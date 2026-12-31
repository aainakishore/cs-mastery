# Tandem · Stage 4 review
| Decision | Alternatives considered | Why |
|---|---|---|
| Replay the same input on both controllers | Different choreographed routes | Make the turn and spacing changes visible |
| Approach the willow with the swordsman and the tea tables with Sui Wen | Empty straight crossing | Place the companion on the side facing a real obstacle |
| Follow a moving shoulder position and fall behind in narrow gaps | Fixed side slot, constant single file | Give the companion a route and a stopping distance of their own |
| Limit angular speed and acceleration | Snap to the path, add a pivot capture | Smooth steering while retaining the reviewed captures |
| Start both controllers on the same approach at the far end of the paving | Start at the usual entrance | Give both companions time to see the obstruction before reaching it |
| Add a 4.5 second inspection shortcut | Require a well-timed pause | Make the spacing difference easy to compare |

## Tests and scope

The Roam panel uses its original movement controller. Both panels use the same lighting and camera rules, adjusted for the split layout. Both repeatable tests use a common control schedule for 12 seconds. Free walk starts at the normal entrance. Selecting a lead restarts the run.

Across both routes at 30, 60, 90 and 120 updates per second, centre separation ranged from 1.05 to 1.67 m. Both companions changed lanes and settled. Two further 200-second controller simulations checked clearance and minimum separation under changing inputs. These tests use padded rectangles around furniture, planting and building edges, not garment or per-triangle collision. Tight pivots can slide or look stiff. The same walk captures are steered and retimed. Rendering was tested in the local Mac browser only. No production changes.
