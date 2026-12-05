---

title: "Shapeoko 3 Resurrection - Part 1 (Dialing In Aluminum with Claude and Fusion)"

publish: true
status: published

date: 2026-12-05 00:00:00 -05:00

tags: [CNC Machining, Shapeoko, Fusion360, Aluminum, AI, Claude]

description: "Using Claude and the Fusion MCP connector to dial in aluminum cutting parameters, and where my own shop knowledge still had to steer"

math: true

---
## Intro
When I upgraded my [Shapeoko 3](https://carbide3d.com/shapeoko/) (a hobby CNC router: a computer-controlled spinning cutter that carves parts out of a block of material) to the larger XXL size, the original Standard-size frame didn't go anywhere. It's been sitting on a shelf, waiting for a second life. This is the start of that resurrection: a linear-rail conversion based on DanStory's HG15 carriage plates, plus an aluminum fixture-plate bed to replace the MDF wasteboard. Every one of those parts is aluminum, and every one of them will be cut on the XXL.

The catch? I've cut plenty of wood, plastic, and MDF on the Shapeoko, but aluminum on a belt-driven machine with a DeWalt trim router is a different animal. Too timid and you rub and smear the material; too aggressive and you weld chips to the endmill, stall the router, or pop the part loose.

So I tried something new. I paired Claude (running in [Claude Code](https://claude.com/claude-code)) with the Autodesk Fusion MCP connector, which lets Claude read and drive [Fusion](https://www.autodesk.com/products/fusion-360/overview), Autodesk's 3D design and machining software, directly: build CAD, write CAM, generate toolpaths, and post G-code. If you want to try it yourself, Autodesk has a [setup guide for Claude and Fusion](https://www.autodesk.com/campaigns/fusion-360/claude-fusion). The goal: turn a pile of YouTube videos, forum threads, and STEP files into a cutting recipe and a dial-in coupon I could actually trust.

It worked better than I expected. It also needed more steering than I expected. This post covers both.

> [!info]- New to CNC? A quick glossary
> - **CNC router**: a machine that moves a spinning cutter along X, Y, and Z to carve a part. The Shapeoko is a popular hobby-grade one.
> - **Endmill**: the cutting bit. "Single-flute" means it has one cutting edge.
> - **CAD / CAM**: CAD is designing the part in 3D; CAM is planning how the machine will cut it.
> - **Toolpath**: the route the cutter follows. **G-code** is that route written as instructions the machine runs.
> - **Feeds and speeds**: how fast the cutter moves (feed) and spins (speed). Get them wrong in aluminum and the bit clogs, chatters, or breaks.
> - **Chip load**: how thick a chip each cutting edge takes per revolution. It's the number everything else is tuned around.
> - **Dial-in coupon**: a sacrificial test part with small features that each test one setting.
> - **MCP**: Model Context Protocol, an open standard that lets an AI assistant use other software, here Fusion, through a "connector."

![[shapeoko-al-coupon-model-iso.png]]
*The finished dial-in coupon as modeled in Fusion: facing zones, adaptive notches, a boss in a recess, a row of helical bores, and a cutout channel*

## The Setup
For context, here's what we were working with:

| | |
| --- | --- |
| Machine | Shapeoko 3 XXL, belt-driven X/Y, HDZ ballscrew Z |
| Spindle | DeWalt DWP611 router, dial 1 ≈ 16,000 RPM |
| Tools | 1/8" and 1/4" single-flute ZrN carbide endmills (Carbide 3D 274Z / 278Z style) |
| CAM | Fusion personal license (one tool per NC file, rapids posted as G1) |
| Material | 6061-T6 plate |
| Coolant | Air blast |

That router speed is the key constraint. A trim router can't go slow, so the only lever left for chip load is feed rate.

## Turning Sources into a Recipe
I handed Claude three videos, a community wiki, and the original build thread (all linked in the References). It pulled the transcripts, extracted every concrete number (RPM, feed, depth of cut, width of cut, ramp angles), and normalized them all to the same unit so I could compare apples to apples: chip load per tooth.

The basic feed equation is simple:

$$
F = h \cdot z \cdot N
$$

where:
- $F$ is the feed rate (ipm),
- $h$ is the chip load per tooth (in),
- $z$ is the number of flutes,
- $N$ is the spindle speed (RPM).

The subtle part is **radial chip thinning**. When the tool only engages a sliver of its diameter, as in adaptive clearing, the actual chip is thinner than the programmed chip load:

$$
h_{eff} = h \cdot 2\sqrt{r(1 - r)}, \quad r = \frac{WOC}{D}
$$

For example, at 30 ipm with a 1/4" single-flute at 16,000 RPM and a 0.030" width of cut ($r = 0.12$), the programmed chip load is 0.00187", but the effective chip is only about 0.00122". This math explains why videos with "wildly different" feeds often agree once you normalize them, and it became the backbone of every number in the recipe.

## Building the Dial-In Coupon in Fusion
This is where the Fusion MCP connector earned its keep. Claude scripted the whole thing through Fusion's API: a parametric coupon design, a tool library, setups, toolpaths, and posted NC files. It then wrote its own G-code analyzer to estimate cycle times and check for collisions and rapids into stock.

Each feature on the coupon tests one variable at a time:

| Feature | What it tells me |
| --- | --- |
| Facing halves (50% vs 20% stepover) | How much stepover I can get away with before tram shows up as ridges |
| Adaptive notches A / B / E | Conservative feed (30 ipm), target feed (50 ipm), and shallow-and-wide (48 ipm at 0.030" DOC) |
| Boss in a recess | Wall finish, floor finish, and tool deflection, measured with a mic |
| Helical bores (Ø4.3 to Ø8 + counterbore) | Hole size accuracy at the exact sizes the real parts need |
| Cutout with a 0.010" onion skin | The profile strategy every real part will use |

It also caught a handful of its own bugs along the way, ones that would have scrapped the coupon: toolpaths cutting on the wrong side of the line (a 1" boss that would have come out 0.75"), open-sided notches where the adaptive gouged 0.22" into the walls, and a Z re-zero spot that had already been faced 0.010" down, the exact thickness of the onion skin. Good catches.

![[shapeoko-al-coupon-adaptive-ladders.png]]
*Adaptive toolpaths for notches A, B (deep and narrow at 30 and 50 ipm), and E (shallow and wide at 48 ipm), each entering on a helical ramp*

## Where I Had to Steer
Here's the part I most wanted to write about. The AI was fast, thorough, and great with math. But left alone, it designed a process that was technically defensible and practically wrong in several places. Each of the corrections below came from me looking at the output with shop-floor eyes.

**1. "Why are we flipping this part?"**
The first plan faced every part on both sides, with dowel pins, screw-down holes, and a flip, for a coupon that was 7.9 hours of machine time. I asked why. Turns out none of the features actually needed a second side. The flip only existed to hit a thickness tolerance that, on closer inspection, didn't matter for any of the parts. One-sided it is.

**2. "This is too much coupon."**
Every gap Claude found in the source videos became another test feature. The coupon grew to a 9 × 6.5" plate, about 2.1 lb of 6061 headed for the scrap bin. Most of those tests were diagnostics, things you'd only run *after* a baseline cut shows a problem. We cut it down to a 4 × 2.75" mini coupon: about 0.7 lb of stock and roughly 2 hours instead of 8.

**3. "That tool won't fit."**
The recipe recommended a 3/8" surfacing cutter and a #7 carbide stub drill. The DWP611 takes a 1/4" collet. A #7 drill has a 0.201" shank. Neither one was ever going to go in the router. Simple, physical, and completely missed.

**4. Workholding is my call.**
The plan assumed edge clamps. I use the painter's-tape-and-superglue trick, which means no clamps to avoid, but the cutout should leave a thin onion skin so the glue never has to hold a freed part on its own.

**5. Cutting air.**
Looking at the toolpaths in Fusion, the cutout roughing spent its first passes cutting nothing, because 2D toolpaths don't know what earlier operations already removed. The boss recess's helical ramp spiraled all the way down from the top through empty space. Switching the cutout to a 3D adaptive with rest machining and starting ramps just above the floor cut the program from 145 to 118 minutes.

![[shapeoko-al-coupon-cutout-3d-adaptive.png]]
*The reworked cutout rough: a 3D adaptive that only cuts the channel material earlier operations left behind*

**6. Breaking its own rule.**
The recipe said to avoid full-width slotting in favor of adaptive clearing. Then the cutout roughing pass did a full-width slot on every layer, copied over from an earlier design. I pointed it out; it agreed and fixed it.

**7. Two tool changes instead of one.**
The programs swapped from the 1/8" tool to the 1/4" and back again. Every tool change on a hobby machine means a manual swap and a Z re-zero, which is a chance to introduce error. Reordering to do all the bores first got it down to one.

**8. The error it couldn't see.**
Fusion's simulation kept flagging a helical bore. Claude's first guess at the cause was wrong. When I sent the screenshot a second time, it found the real issue: the hole under the counterbore was cut *before* the counterbore, so the tool dropped 0.18" straight down into solid aluminum before it started spiraling. Its own G-code checker missed it because my post writes rapids as G1 feed moves. The fix (bores first) happened to be the same reorder that solved the tool change. Claude then wrote a new checker that tracks remaining material across files, and it flags exactly that move.

![[shapeoko-al-coupon-helical-bores.png]]
*Helical bores with the 1/8" endmill, now the first program and cut from the top down, counterbore before the hole beneath it*

The pattern across all of these: **the AI optimized what it was told to optimize and rarely stepped back to ask whether the setup made sense.** It didn't know my workholding, didn't think about collet sizes, didn't feel the pain of an extra tool change, and didn't look at a toolpath and think "that's a lot of air." That's domain knowledge, and it still had to come from me.

## The Baseline
After the course corrections, the mini coupon (`Al_DialIn_Coupon_Mini_v3`) comes out as four programs, one tool change, about 2 hours:

| # | Program | Tool | Key parameters | Time |
| --- | --- | --- | --- | --- |
| 1 | Helical bores + counterbore | 1/8" 274Z | 10 ipm, 0.010" per turn | 13 min |
| — | *Tool change, re-zero Z on raw stock* | | | |
| 2 | Facing (two stepover zones) | 1/4" 278Z | 24 ipm | 32 min |
| 3 | Adaptive notches + boss/recess | 1/4" 278Z | 30 / 50 / 48 ipm adaptive, 0.010" wall finish | 23 min |
| 4 | Cutout (3D adaptive + finish) | 1/4" 278Z | 30 ipm rough, 0.010" onion skin | 51 min |

All at dial 1 (≈16,000 RPM), single flute, air blast, 0.75" stickout.

## Learnings
#### Where AI Shines
- **Research synthesis.** Turning three videos and a forum thread into a single normalized comparison table would have taken me an evening. It took minutes, with timestamps.
- **Math with receipts.** Every feed came with the chip-thinning calculation shown, so I could check it.
- **Driving Fusion.** Scripting CAD and CAM through the MCP connector is genuinely powerful: rebuildable, versioned, and repeatable.
- **Checking its own work.** Writing a G-code analyzer to verify posted toolpaths caught several scrap-worthy bugs.

#### Where It Still Needs You
- **Physical constraints.** Collet sizes, workholding, and what's actually on your bench.
- **Process sense.** Tool change count, air cutting, and whether a second setup is worth it.
- **Scope.** Knowing when "more test features" turns into wasted stock and hours.
- **Trust, but simulate.** Run Fusion's Simulate yourself, and when something looks off, push back. The AI did best when I pointed at a specific problem.

## Next Up
The coupon still has to meet aluminum. Next step is running a final Fusion simulation on `Mini_v3`, gluing down a blank, and logging chip color, sound, and mic measurements for every feature. Those results become the defaults for the real parts, starting with the X motor spacer.

## Conclusion
Using Claude with the Fusion MCP connector felt like working with a very fast, very well-read junior engineer who has never stood next to a running machine. It did the research, the math, and the tedious CAM scripting faster than I ever could, and it checked its own work more carefully than I usually do. But the best decisions in this project (one setup instead of two, a smaller coupon, fewer tool changes, less air cutting) came from knowing how the shop actually works.

Don't blindly follow the toolpaths. Use AI to go faster, and use your experience to point it in the right direction.

Have you tried using AI for feeds and speeds or CAM? I'd love to hear where it helped and where it led you astray. And stay tuned for Part 2, when the first chips fly.

## References
1. [How to Machine Aluminum on the Shapeoko 3 - Richard Cournoyer](https://youtu.be/PWMIHLF6D6Y)
2. [Aluminum Feeds and Speeds for the Shapeoko (Material Monday) - Carbide 3D](https://youtu.be/RH4AXz_rtPo)
3. [Shapeoko Feeds & Speeds and Machining Tips! - NYC CNC](https://youtu.be/b8CndwnfoCM)
4. [Shapeoko CNC A to Z - Cutting Metal (Profile Cut in Aluminium)](https://shapeokoenthusiasts.gitbook.io/shapeoko-cnc-a-to-z/cutting-metal#profile-cut-in-aluminium)
5. [Shapeoko 3 Linear Rail Carriage Plates - DanStory (Thingiverse)](https://www.thingiverse.com/thing:4183138)
6. [Shapeoko on the Rails - Carbide 3D Community build thread](https://community.carbide3d.com/t/shapeoko-on-the-rails/19515)
7. [Claude Code](https://claude.com/claude-code)
8. [Claude + Fusion: setting up the Fusion MCP connector - Autodesk](https://www.autodesk.com/campaigns/fusion-360/claude-fusion)
9. [Model Context Protocol](https://modelcontextprotocol.io/)
