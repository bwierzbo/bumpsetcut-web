// Tells iOS that the app opens shared rallies. The app names this site in its
// Associated Domains entitlement.
export const dynamic = "force-static";

export function GET() {
  return Response.json({
    applinks: {
      details: [{ appIDs: ["8UHLPBQL7Y.app.BumpSetCut"], components: [{ "/": "/rally/*" }] }],
    },
  });
}
