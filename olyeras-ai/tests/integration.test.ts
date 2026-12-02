// Gerçek (geçici) PostgreSQL ile: firma izolasyonu, çift rezervasyon engeli, komisyon, denetim kaydı.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as repo from "@/lib/db/repo";
import { getPool, closePool } from "@/lib/db/pool";
import { parseTL } from "@/lib/domain/money";

const run = process.env.DATABASE_URL ? describe : describe.skip;
const pw = "test-sifre-12345";
const S = Date.now();

run("entegrasyon", () => {
  let cust: repo.SessionUser, supA: repo.SessionUser, supB: repo.SessionUser, cust2: repo.SessionUser;
  let catId: number, machineA: number;

  async function mk(kind: "musteri" | "tedarikci", name: string) {
    const email = `${name}-${S}@test.local`;
    await repo.registerCompany({ legalName: `TEST ${name}`, kind, fullName: name, email, password: pw, kvkkAck: true });
    const l = await repo.login(email, pw);
    return (await repo.userFromToken(l!.token))!;
  }

  beforeAll(async () => {
    cust = await mk("musteri", "insaat1"); cust2 = await mk("musteri", "insaat2");
    supA = await mk("tedarikci", "hafriyatA"); supB = await mk("tedarikci", "hafriyatB");
    catId = (await repo.listCategories()).find((c) => c.slug === "ekskavator")!.id;
    machineA = await repo.addMachine(supA, { categoryId: catId, brand: "TEST", withOperator: true });
  });
  afterAll(closePool);

  it("KVKK onayı olmadan kayıt yok; yanlış şifre ile giriş yok", async () => {
    await expect(repo.registerCompany({ legalName: "X", kind: "musteri", fullName: "X", email: `x-${S}@t.l`, password: pw, kvkkAck: false })).rejects.toThrow();
    expect(await repo.login(`insaat1-${S}@test.local`, "yanlis-sifre-000")).toBeNull();
  });

  it("müşteri makine ekleyemez", async () => {
    await expect(repo.addMachine(cust, { categoryId: catId, withOperator: true })).rejects.toThrow(repo.AuthzError);
  });

  it("tam akış + rakip fiyat gizliliği + komisyon + çift rezervasyon engeli", async () => {
    const rid = await repo.createRequest(cust, { type: "kiralama", categoryId: catId, locationText: "Didim Altınkum",
      startDate: "2027-03-01", durationDays: 3, withOperator: true, description: "test" });

    // başka müşteri talebi göremez (açık talepler yalnız tedarikçilere açık)
    await expect(repo.getRequest(cust2, rid)).rejects.toThrow(repo.AuthzError);
    // tedarikçi müşteri adını göremez
    expect((await repo.getRequest(supA, rid))!.customer_name).toMatch(/Gizli/);

    const oA = await repo.submitOffer(supA, { requestId: rid, machineId: machineA, priceKurus: parseTL("60.000"),
      includesFuel: true, includesTransport: true, availableFrom: "2027-03-01", leadTimeDays: 0, paymentTermDays: 30 });
    await repo.submitOffer(supB, { requestId: rid, priceKurus: parseTL("55.000"),
      includesFuel: false, includesTransport: true, availableFrom: "2027-03-02", leadTimeDays: 1, paymentTermDays: 0 });

    // B, A'nın makinesiyle teklif veremez
    await expect(repo.submitOffer(supB, { requestId: rid, machineId: machineA, priceKurus: 1n, includesFuel: true,
      includesTransport: true, availableFrom: "2027-03-01", leadTimeDays: 0, paymentTermDays: 0 })).rejects.toThrow(repo.AuthzError);

    expect((await repo.listOffers(cust, rid)).length).toBe(2);
    const seenByB = await repo.listOffers(supB, rid);
    expect(seenByB.length).toBe(1); expect(Number(seenByB[0].supplier_company_id)).toBe(supB.companyId);

    // tedarikçi kabul edemez
    await expect(repo.acceptOffer(supA, oA)).rejects.toThrow(repo.AuthzError);
    const acc = await repo.acceptOffer(cust, oA);
    expect(acc.commission.commission).toBe(parseTL("3.000")); // %5 varsayılan
    expect(acc.reservationId).not.toBeNull();

    // aynı makine, çakışan tarih: ikinci talep kabulü DB tarafından reddedilir
    const rid2 = await repo.createRequest(cust2, { type: "kiralama", categoryId: catId, locationText: "Didim",
      startDate: "2027-03-02", durationDays: 2, withOperator: true, description: "çakışma testi" });
    const oA2 = await repo.submitOffer(supA, { requestId: rid2, machineId: machineA, priceKurus: parseTL("40.000"),
      includesFuel: true, includesTransport: true, availableFrom: "2027-03-02", leadTimeDays: 0, paymentTermDays: 0 });
    await expect(repo.acceptOffer(cust2, oA2)).rejects.toThrow(/exclude|çakış|conflict|reservations/i);
    // işlem geri alındı: teklif hâlâ 'verildi', talep durumu değişmedi
    const st = await getPool().query(`SELECT o.status, r.status AS rs FROM offers o JOIN requests r ON r.id=o.request_id WHERE o.id=$1`, [oA2]);
    expect(st.rows[0]).toEqual({ status: "verildi", rs: "teklif_toplaniyor" });

    expect(await repo.isMachineAvailable(machineA, new Date("2027-03-02"), new Date("2027-03-03"))).toBe(false);
    expect(await repo.isMachineAvailable(machineA, new Date("2027-03-10"), new Date("2027-03-11"))).toBe(true);

    // denetim kaydı: kritik durum geçişleri aktörle birlikte tutuldu
    const audit = await getPool().query(`SELECT actor_user_id, new_status FROM audit_log WHERE entity='requests' AND entity_id=$1 ORDER BY id`, [rid]);
    expect(audit.rows.map((r) => r.new_status)).toEqual(["acik", "teklif_toplaniyor", "teklif_kabul"]);
    expect(Number(audit.rows[2].actor_user_id)).toBe(cust.id);
  });

  it("geçersiz durum geçişi reddedilir; yönetici paneli yetkisiz kullanıcıya kapalı", async () => {
    const rid = await repo.createRequest(cust, { type: "hafriyat", locationText: "Didim", startDate: "2027-04-01",
      volumeM3: 300, withOperator: true, description: "t" });
    await repo.updateRequestStatus(cust, rid, "iptal");
    await expect(repo.updateRequestStatus(cust, rid, "acik")).rejects.toThrow(/Geçersiz/);
    await expect(repo.adminOverview(cust)).rejects.toThrow(repo.AuthzError);
  });
});
