import "server-only";
import { db, hasSupabase } from "./supabase/admin";
import type { Category, Product } from "./types";

// Espelho do seed da migration. Usado só quando o Supabase ainda não está configurado,
// para o site abrir na pré-visualização e no primeiro deploy.
const SEED_CATEGORIES: Category[] = [
  { id: "brownies", name: "Brownies", sort: 1 },
  { id: "trufados", name: "Trufados e cones", sort: 2 },
  { id: "docinhos", name: "Docinhos", sort: 3 },
  { id: "kits", name: "Kits e festas", sort: 4 },
];

const s = (
  slug: string,
  name: string,
  description: string,
  category_id: string,
  unit_label: string,
  photo: string,
  badge: string | null,
  featured: boolean,
  sort: number,
): Product => ({
  id: `seed-${slug}`,
  slug,
  name,
  description,
  category_id,
  price_cents: null,
  unit_label,
  image_url: `/fotos/${photo}.webp`,
  badge,
  caption: CAPTIONS[slug] ?? null,
  active: true,
  featured,
  sort,
});

const CAPTIONS: Record<string, string> = {
  "brownie-burger": "Deu a louca na confeiteira… e o surto de novidades veio!",
  "brownie-morango": "Tem combinações que conquistam à primeira mordida.",
  "bites-brownie-berry": "Pra quem ama doce que surpreende no sabor e na apresentação.",
  "cone-trufado": "Vos apresento essa beldade…",
  "pao-de-mel": "Impossível comer um só.",
  "palha-italiana-cravejada": "Experimente e descubra seu novo vício!",
  "copo-da-felicidade": "Cada mordida é um momento de felicidade.",
  "docinhos-flor": "Mais do que doces, carinho em cada detalhe.",
  "kit-festa": "Vamos adoçar esse momento juntos!",
  "kit-empresarial": "Sua empresa pode adoçar o dia de alguém.",
};

const SEED_PRODUCTS: Product[] = [
  s("brownie-burger", "Brownie Burger", "Dois brownies macios recheados com Nutella, brigadeiro branco, morangos frescos e brigadeiro gourmet.", "brownies", "unidade", "brownie-burger", "O mais pedido", true, 1),
  s("brownie-morango", "Brownie com morango", "Brownie com camada generosa de chocolate cremoso e morangos fresquinhos.", "brownies", "unidade", "brownie-morango-espeto", null, false, 2),
  s("bites-brownie-berry", "Bites de Brownie & Berry Supreme", "Mordidas de brownie com morango, muito recheio e cobertura de chocolate.", "brownies", "unidade", "brownie-burger-morango", "Novidade", false, 3),
  s("cone-trufado", "Cone trufado", "Casquinha crocante com muito recheio. Sabores: chocolate, morango, chocolate com amendoim e Laka & Oreo.", "trufados", "unidade", "cones-trufados", null, true, 1),
  s("pao-de-mel", "Pão de mel", "Casquinha de chocolate por fora e recheio que derrete por dentro.", "trufados", "unidade", "pao-de-mel", null, false, 2),
  s("palha-italiana-cravejada", "Palha italiana cravejada", "Brigadeiro cremoso com calda triturada e biscoitinho crocante.", "docinhos", "unidade", "palha-italiana", "Novidade", false, 1),
  s("copo-da-felicidade", "Copo da felicidade", "Camadas de brownie, morango, creme e chantilly no copo.", "docinhos", "unidade", "copo-da-felicidade", null, true, 2),
  s("docinhos-flor", "Docinhos de flor", "Docinhos modelados em flor, em forminhas rendadas. Ideais para mesa de festa e lembrancinha.", "docinhos", "cento", "brigadeiro-flor", null, false, 3),
  s("kit-festa", "Kit festa", "Brigadeiros gourmet, pirulitos de chocolate, cupcakes e copinhos recheados, montados para o seu evento e orçamento.", "kits", "kit", "kit-festa", "Monte o seu", true, 1),
  s("kit-empresarial", "Kit empresarial", "Caixas personalizadas para presentear equipes e clientes, com doces artesanais e cartão da sua empresa.", "kits", "kit", "kit-festa", null, false, 2),
  s("kit-revenda", "Kit revenda", "Doces em quantidade com preço de revenda para você vender no seu ponto.", "kits", "kit", "brownie-morango-espeto", null, false, 3),
];

export async function getCatalog(): Promise<{ categories: Category[]; products: Product[]; live: boolean }> {
  if (!hasSupabase()) return { categories: SEED_CATEGORIES, products: SEED_PRODUCTS, live: false };
  const client = db();
  const [cats, prods] = await Promise.all([
    client.from("categories").select("*").order("sort"),
    client.from("products").select("*").eq("active", true).order("sort"),
  ]);
  if (cats.error || prods.error) {
    console.error("catalog", cats.error ?? prods.error);
    return { categories: SEED_CATEGORIES, products: SEED_PRODUCTS, live: false };
  }
  return { categories: cats.data as Category[], products: prods.data as Product[], live: true };
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!hasSupabase()) return SEED_PRODUCTS.filter((p) => ids.includes(p.id));
  const { data, error } = await db().from("products").select("*").in("id", ids).eq("active", true);
  if (error) throw error;
  return data as Product[];
}

export async function getAllCategories(): Promise<Category[]> {
  if (!hasSupabase()) return SEED_CATEGORIES;
  const { data } = await db().from("categories").select("*").order("sort");
  return (data as Category[]) ?? SEED_CATEGORIES;
}
