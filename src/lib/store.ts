export const STORE = {
  name: "Rovani Confeitaria",
  tagline: "Amor em cada pedacinho",
  city: "Paulínia, SP",
  instagram: "https://instagram.com/_rovani.doces",
  instagramHandle: "@_rovani.doces",
  whatsappDisplay: "(19) 98110-0916",
};

export function storeWhatsapp() {
  return (process.env.STORE_WHATSAPP || "5519981100916").replace(/\D/g, "");
}
