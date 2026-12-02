import { CONTACT_EMAIL } from "@/i18n/dict";
export const metadata = { title: "KVKK aydınlatma metni (taslak)" };
// TASLAK: avukat onayı olmadan canlıda nihai metin olarak kullanılmaz (LEGAL_CHECKLIST L-03).
export default function Page() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-14 text-mist [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_strong]:text-white">
      <h1 className="text-3xl font-bold text-white">KVKK aydınlatma metni</h1>
      <p className="rounded-lg border border-electric/40 bg-signal/10 p-3 text-sm text-white">Bu metin <strong>taslaktır</strong> ve hukuki inceleme beklemektedir. Nihai metin yayımlandığında bu uyarı kaldırılacaktır.</p>
      <h2>Veri sorumlusu</h2><p>OLYERAS AI (unvan ve adres şirket kuruluşuyla birlikte eklenecektir). İletişim: <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      <h2>İşlenen veriler</h2><p>Firma yetkilisinin adı soyadı, e-posta, telefon; firma unvanı, vergi numarası; talep, teklif, mesaj ve iş kayıtları; oturum ve güvenlik kayıtları (IP adresine dayalı deneme sınırı, denetim kaydı).</p>
      <h2>Amaçlar ve hukuki sebepler</h2><p>Üyelik ve sözleşmenin kurulması/ifası; teklif toplama ve iş kaydı; bilgi güvenliği; yasal yükümlülükler. Ticari elektronik ileti yalnız ayrıca onay verildiğinde ve İYS kurallarına uygun gönderilir.</p>
      <h2>Aktarım</h2><p>Teklif kabul edilene kadar iletişim bilgileriniz karşı tarafa aktarılmaz. Barındırma ve yapay zekâ hizmeti sağlayıcılarına aktarım ve yurt dışı aktarım koşulları nihai metinde belirtilecektir.</p>
      <h2>Haklarınız</h2><p>KVKK m.11 kapsamındaki başvurularınızı {CONTACT_EMAIL} adresine iletebilirsiniz.</p>
    </article>
  );
}
