# Site photos

The Construction page and the family's progress page show **one photo: the family's own house as it stands today**. On Construction that is the photo of the stage being built now (or, once the house is finished, the last accepted one); on the family's page, which shows verified work only, it is the latest accepted photo. Before any photo exists, the house drawing stands in. Earlier stage photos stay one click away ("View photo") rather than in a row of thumbnails.

These are real site photos taken by field officers and stored by the API. Nothing is an example of some other house.

## In the demo

The demo families are invented, so their photos are stand-ins: 15 real photographs of village houses in the Konkan (Ratnagiri district, Maharashtra) by **urbzoo**, December 2015, published on Wikimedia Commons under **CC BY 2.0**. Each file is credited in [`frontend/public/demo/families/CREDITS.md`](../frontend/public/demo/families/CREDITS.md) and under every photo in the app.

| Family | Stage now | Photos |
|---|---|---|
| Saroja B (Bidadi) | Walls going up, waiting for review | plinth, walls |
| Lakshmamma (Hosahalli) | Roof, waiting for review | plinth, walls, roof |
| Gowramma (Kudur) | Keys handed over | foundation, walls, roof, finished house |
| Manjunath G (Bidadi) | Planning | the empty plot |
| Nagaraju K, Shivamma, Kamala D, Ravi Kumar, Thimmaiah | Before building | their present home |

**How they were chosen:** small single-storey homes in local laterite or brick with a sheet or tile roof, close to what PMAY-G builds; no people in frame; one photo per family and stage, never shared between families, so the reused-photo check stays meaningful. The finished house is a small home with a tiled roof, not a large bungalow.

**What was turned down:** the Pradhan Mantri Awas Yojana category on Commons (scheme events with politicians, not houses), city high-rises and apartments, temples and forts, photos with people, and the earlier set of four example homes from different states, which showed every family the same houses.

**Prepared for the demo:** each photo was resized to 960 px wide and cropped where needed, and the demo wrote a sample GPS position on that family's plot and a capture time into its EXIF, so the where/when checks read the files themselves. A problem photo for the checks is simply another family's real photo sent again.
