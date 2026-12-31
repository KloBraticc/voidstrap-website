import { getImage, inferRemoteSize } from "astro:assets";
import { loadNews } from "../../functions/_lib/news.js";

const WIDTH = 960;

async function shrink(address) {
  const original = await inferRemoteSize(address);
  const size = { width: Math.min(WIDTH, original.width), height: Math.round(original.height * Math.min(1, WIDTH / original.width)) };
  const { src } = await getImage({ src: address, ...size, format: "webp", quality: 70 });
  return [address, { src, ...size }];
}

export async function buildNews() {
  const posts = await loadNews().catch(() => []);
  const results = await Promise.allSettled(posts.filter((post) => post.image).map((post) => shrink(post.image)));
  return { posts, pictures: Object.fromEntries(results.filter((result) => result.status === "fulfilled").map((result) => result.value)) };
}
