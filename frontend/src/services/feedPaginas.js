import { getFollowingFeedRequest, getGlobalFeedRequest } from "./feedService";
import { getActivityRequest } from "./socialService";

const POR_PAGINA = 10;

// El feed pagina `{ items, hasMore }`; se acepta también una lista suelta.
const pagina = (datos) => {
  if (Array.isArray(datos)) return { items: datos, hayMas: datos.length === POR_PAGINA };
  return { items: datos?.items ?? [], hayMas: Boolean(datos?.hasMore) };
};

const delFeed = (pedido) => async (page) =>
  pagina((await pedido({ page, pageSize: POR_PAGINA }))?.data);

export const PAGINAS = {
  global: delFeed(getGlobalFeedRequest),
  following: delFeed(getFollowingFeedRequest),
  activity: async (page) => pagina(await getActivityRequest({ page, pageSize: POR_PAGINA })),
};
