export function onRequest({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  return env.LOBBY.get(env.LOBBY.idFromName("twinly")).fetch(request);
}
