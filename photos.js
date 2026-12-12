// Fotos reales de las especies, desde Wikipedia en español (imágenes de Wikimedia Commons).
// Se buscan por nombre científico y se guardan en el navegador para no pedirlas de nuevo.
window.Photos = (() => {
  const mem = {};
  const KEY = "gdc-photos-v2";
  const saved = JSON.parse(localStorage.getItem(KEY) || "{}");

  async function get(sci) {
    if (mem[sci]) return mem[sci];
    if (saved[sci]) return (mem[sci] = saved[sci]);
    const title = encodeURIComponent(sci.replace(/ /g, "_"));
    const res = await fetch(`https://es.wikipedia.org/api/rest_v1/page/summary/${title}`);
    if (!res.ok) throw new Error("Sin foto");
    const j = await res.json();
    // Wikimedia solo entrega ciertos tamaños; probamos varios en orden hasta que uno cargue
    const list = [];
    if (j.thumbnail) list.push(j.thumbnail.source.replace(/\/\d+px-/, "/960px-"));
    if (j.originalimage && j.originalimage.width <= 2500) list.push(j.originalimage.source);
    if (j.thumbnail) list.push(j.thumbnail.source);
    const info = {
      img: list[0] || null,
      list,
      thumb: j.thumbnail ? j.thumbnail.source : list[0] || null,
      url: j.content_urls?.desktop?.page || `https://es.wikipedia.org/wiki/${title}`
    };
    mem[sci] = info;
    saved[sci] = info;
    localStorage.setItem(KEY, JSON.stringify(saved));
    return info;
  }

  return { get };
})();
