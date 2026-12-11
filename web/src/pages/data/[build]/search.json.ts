// /data/{build}/search.json (Wave 3 contract W3-C8): the apps' offline search index, emitted at
// build time for the active build. `encodeSearchIndex` fails the build over the spec's gzipped
// ceiling.
import type { APIRoute, GetStaticPaths } from 'astro';
import { buildSearchIndex, encodeSearchIndex } from '../../../lib/search/search-index';
import { ACTIVE_BUILD, hasBuildData, readClassItems } from '../../../lib/search/read-build';

export const getStaticPaths: GetStaticPaths = () =>
  hasBuildData(ACTIVE_BUILD) ? [{ params: { build: ACTIVE_BUILD } }] : [];

export const GET: APIRoute = ({ params }) => {
  const build = params.build as string;
  const index = buildSearchIndex({ build, classItems: readClassItems(build) });
  return new Response(encodeSearchIndex(index), { headers: { 'Content-Type': 'application/json' } });
};
