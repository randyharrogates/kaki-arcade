# T-76 Rojak and kopi instructions

TR-003, TR-004, TR-032, TR-036, TR-040

## Close-out

Rojak tickets say “Hold ○ mix”. Kopi and kaya toast tickets say “Hold ○ brew”. The next kopi stop says “Fill cup” with the same plating-counter symbol used in the kitchen. Each cook’s phone shows their next action from their held item, the reachable station and the contents of their own kitchen.

A cook carrying chopped fruit can find a compatible plate or park the fruit to fetch a plate. The phone names the next missing fruit and offers mixing once all three chopped ingredients are on the plate. For kopi, carrying an empty cup gives a destination even in the middle of the floor. At the plating counter the phone explains how to stage the cup, fetch kopi, brew it at Drinks, fill the cup, then serve it or pair it with kaya toast. When both plating counters are busy, the phone tells the cook to park the cup and free a counter.

Two sampled-input journeys cooked and served rojak and kopi. The session regression observed one new layout upon brew completion, one after pickup and zero duplicates while Circle was held or the cook moved. Physical pointer tests kept Circle and the stick engaged through a wire revision and verified release. The mounted phone test checked the full heading, four face buttons and control bounds at 667×375, 844×390 and 932×430 for leaders and other cooks. All seven recipes passed the cooking and service tests and both ticket widths passed the route layout checks. TypeScript, focused ESLint and design lint passed.

The retained 667×375 phone screenshots show the [carried cup](../../uat/evidence/T-76-recipe-controls/phone-cup.png), [ready rojak](../../uat/evidence/T-76-recipe-controls/phone-mix.png) and [occupied plating counters](../../uat/evidence/T-76-recipe-controls/phone-busy.png). The mounted TV screenshots show rojak, kopi and kaya together at [1280×720](../../uat/evidence/T-76-recipe-controls/recipes-1280.png) and [1920×1080](../../uat/evidence/T-76-recipe-controls/recipes-1920.png).

## Paired verification

The paired Chromium run passed both recipes on the integration checkout. One simulated phone brewed and filled a cup, then served it. In a second room the phone prompted for turnip after pineapple, cucumber after turnip, and “Hold ○ to mix rojak” once the plate held all three chopped ingredients. The cook mixed, picked up and served the dish against an open order. All seven captures were reviewed. [Paired report](../../uat/evidence/T-76-recipe-controls/compact-queue-1127/REPORT.md) · [Mix prompt](../../uat/evidence/T-76-recipe-controls/compact-queue-1127/06-phone1-phone-after-cucumber.jpg) · [Served rojak](../../uat/evidence/T-76-recipe-controls/compact-queue-1127/07-host-host-served-rojak.jpg)
