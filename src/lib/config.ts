export const FREE_LESSONS = 3; // jumlah video gratis per kelas
export const MIN_PAYMENT = Number(process.env.MIN_PAYMENT ?? 25000);
export const PASS_PERCENT = 75;
export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
