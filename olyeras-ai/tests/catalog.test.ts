// Katalog: filtreler, müsaitlik, hedefli talep görünürlüğü, veri sızıntısı yok.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as repo from "@/lib/db/repo";
import * as cat from "@/lib/db/catalog";
import { closePool } from "@/lib/db/pool";
import { parseTL } from "@/lib/domain/money";

const run = process.env.DATABASE_URL ? describe : describe.skip;
const S = Date.now(); const pw = "katalog-sifre-123";

run("katalog", () => {
  let cust: repo.SessionUser, supA: repo.SessionUser, supB: repo.SessionUser;
  let mini: number, kamyon: number, mA: number, mA2: number, mB: number;
  async function mk(kind: "musteri" | "tedarikci", name: string) {
    const email = `${name}-${S}@test.local`;
    await repo.registerCompany({ legalName: `KAT ${name} ${S}`, kind, fullName: name, email, phone: "05321112233", taxNo: String(S).slice(-10), password: pw, kvkkAck: true }).catch(async () =>
      repo.registerCompany({ legalName: `KAT ${name} ${S}`, kind, fullName: name, email, password: pw, kvkkAck: true }));
    return (await repo.userFromToken((await repo.login(email, pw))!.token))!;
  }
  beforeAll(async () => {
    cust = await mk("musteri", "kcust"); supA = await mk("tedarikci", "ksupA"); supB = await mk("tedarikci", "ksupB");
    const cs = await repo.listCategories();
    mini = cs.find((c) => c.slug === "mini_ekskavator")!.id; kamyon = cs.find((c) => c.slug === "kamyon")!.id;
    mA = await repo.addMachine(supA, { categoryId: mini, brand: `Zeta${S}`, year: 2021, capacityValue: 3.5, capacityUnit: "ton", withOperator: true, dailyRateKurus: parseTL("9.000"), district: "Didim", neighborhood: "Altınkum" });
    mA2 = await repo.addMachine(supA, { categoryId: kamyon, brand: `Zeta${S}`, year: 2015, withOperator: true, dailyRateKurus: parseTL("6.000"), district: "Söke" });
    mB = await repo.addMachine(supB, { categoryId: mini, brand: `Zeta${S}`, year: 2018, withOperator: false, dailyRateKurus: parseTL("7.500"), district: "Didim" });
    await repo.addMachine(supB, { categoryId: mini, brand: `Zeta${S}`, withOperator: false, publicListing: false });
  });
  afterAll(closePool);

  const q = (f: cat.CatalogFilters) => cat.searchMachines({ q: `Zeta${S}`, ...f }).then((r) => r.items.map((i) => i.id).sort());

  it("filtreler ve gizli ilan", async () => {
    expect(await q({})).toEqual([mA, mA2, mB].sort());                       // yayında olmayan ilan görünmez
    expect(await q({ category: "mini_ekskavator" })).toEqual([mA, mB].sort());
    expect(await q({ district: "Söke" })).toEqual([mA2]);
    expect(await q({ withOperator: false })).toEqual([mB]);
    expect(await q({ yearMin: 2019 })).toEqual([mA]);
    expect(await q({ capacityMin: 3 })).toEqual([mA]);
    expect(await q({ priceMaxKurus: parseTL("7.500") })).toEqual([mA2, mB].sort());
    expect(await q({ companyId: supB.companyId! })).toEqual([mB]);
    const sorted = (await cat.searchMachines({ q: `Zeta${S}`, sort: "fiyat_artan" })).items.map((i) => i.id);
    expect(sorted).toEqual([mA2, mB, mA]);
  });

  it("arama metnindeki % ve _ joker değil, düz karakter", async () => {
    expect((await cat.searchMachines({ q: "%" })).items.every((i) => [i.title, i.brand, i.model, i.category_name].join(" ").includes("%"))).toBe(true);
  });

  it("müsaitlik filtresi bakım bloğu ve rezervasyonu dışlar", async () => {
    await repo.blockAvailability(supA, mA, new Date("2027-05-10"), new Date("2027-05-12"), "bakim");
    expect(await q({ category: "mini_ekskavator", availableFrom: "2027-05-11", availableTo: "2027-05-11" })).toEqual([mB]);
    expect(await q({ category: "mini_ekskavator", availableFrom: "2027-05-12", availableTo: "2027-05-13" })).toEqual([mA, mB].sort());
    await expect(repo.blockAvailability(supB, mA, new Date("2027-06-01"), new Date("2027-06-02"), "bakim")).rejects.toThrow(repo.AuthzError);
  });

  it("herkese açık makine/firma verisinde iletişim ve vergi bilgisi yok", async () => {
    const m = await cat.getMachinePublic(mA);
    const c = await cat.getCompanyPublic(supA.companyId!);
    const blob = JSON.stringify([m, c]);
    expect(blob).not.toMatch(/0532|@test\.local|tax_no|phone|email/);
    expect(await cat.getCompanyPublic(cust.companyId!)).toBeNull();          // müşteri firmaların profili yok
  });

  it("makineye özel talep: broadcast=false yalnız hedef firmaya görünür", async () => {
    const rid = await repo.createRequest(cust, { type: "kiralama", locationText: "Didim", startDate: "2027-07-01", durationDays: 2,
      withOperator: true, description: "hedefli", targetMachineId: mA, broadcast: false });
    expect((await repo.listOpenRequestsForSupplier(supA)).some((r) => Number(r.id) === rid)).toBe(true);
    expect((await repo.listOpenRequestsForSupplier(supB)).some((r) => Number(r.id) === rid)).toBe(false);
    await expect(repo.getRequest(supB, rid)).rejects.toThrow(repo.AuthzError);
    await expect(repo.submitOffer(supB, { requestId: rid, priceKurus: 1n, includesFuel: true, includesTransport: true,
      availableFrom: "2027-07-01", leadTimeDays: 0, paymentTermDays: 0 })).rejects.toThrow(repo.AuthzError);
    const req = await repo.getRequest(supA, rid);
    expect(Number(req!.category_id)).toBe(mini);                              // kategori makineden alınır
  });

  it("broadcast=true: hedef firma önde, diğerleri de görür; kendi makinesine talep yok", async () => {
    const rid = await repo.createRequest(cust, { type: "kiralama", locationText: "Didim", startDate: "2027-07-05", durationDays: 1,
      withOperator: true, description: "yayın", targetMachineId: mA, broadcast: true });
    expect((await repo.listOpenRequestsForSupplier(supB)).some((r) => Number(r.id) === rid)).toBe(true);
    const listA = await repo.listOpenRequestsForSupplier(supA);
    expect(listA.find((r) => Number(r.id) === rid)!.targeted_to_me).toBe(true);
    await expect(repo.createRequest(supA, { type: "kiralama", locationText: "x", startDate: "2027-07-05", withOperator: true,
      description: "kendi", targetMachineId: mA })).rejects.toThrow(repo.AuthzError);
  });

  it("dolu günler takvimi", async () => {
    const days = await cat.busyDays(mA, 35);
    expect(Array.isArray(days)).toBe(true);
  });
});
