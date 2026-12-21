---
title: "Light watch"
github: "https://github.com/Laurentsandler/ESP32-LED-Watch/tree/main"
description: "An aesthetically pleasing watch that displays time using lights."
created_at: "2026-12-09"
total_time: "33h"
---

# December 9, 2026: Brainstormed
<!-- fabricate:entry 5648 -->

I got this idea for a watch that displays the hour with 8 lights in a circle under some plastic, with a capacitive button underneath to switch between hours mins and seconds. 

I had chatgpt generate a render based on a 3d model i made:

My 3d model:

![](https://fabricate.hackclub-assets.com/d7da02308015d344acb3c27cace1de00225d77d205a001976db44806d21356d9/image-png/Screenshot%202026-12-09%20at%208.13.17%E2%80%AFPM.png)
![](https://fabricate.hackclub-assets.com/21ec9bac671c1a41a0cb0de4422e646133353c01fd03b08f0338de1c329f1805/image-png/Screenshot%202026-12-09%20at%208.13.28%E2%80%AFPM.png)

chatgpt render:
![](https://fabricate.hackclub-assets.com/4351da0db7d21964c0f1a210b35b0029dec5692daebf6d6bb5b33fe31fefa20a/image-png/image.png)

**Total time spent: 3h**

# December 9, 2026 (entry 2): Started on the pcb schematic
<!-- fabricate:entry 5650 -->

I started working on the schematic for the watch. I based it off an ESP32 C3 and because this was a watch I added two separate clock modules, or quartz timing modules: one for the ESP32 and one low-power one that keeps the time.

When the watch is in low-power mode I also added some battery management electronics 

This took quite a bit of time as I needed to research how to use every single component. 

![](https://fabricate.hackclub-assets.com/198dbc5d52a4b2188531d1c4ad807ea5a9b936c5974f18d3cc9544d98f9c17a8/image-png/image.png)

**Total time spent: 6h**

# December 9, 2026 (entry 3): Finished the schematic
<!-- fabricate:entry 5651 -->

I finished the schematic, adding all of the lights and their supporting capacitors, as well as adding the touch chip responsible for sensing the capacitive touch of foil that will be pressed on the top of the watch. Then I generally cleaned up the schematic as well. 

![](https://fabricate.hackclub-assets.com/dd5d38ab037892057e6c66e75dd2700d2342fc7859d49f09f1690bfd899077f1/image-png/image.png)

**Total time spent: 5h**

# December 9, 2026 (entry 4): Started on the pcb
<!-- fabricate:entry 5654 -->

Using Expressive's documentation, I started to lay out all the components I needed, including the antenna, and I placed some battery pads to charge the battery. I also placed test points in case I need to test the circuit. The following is the bottom side and it has the USB-C connector and most of the components:

![](https://fabricate.hackclub-assets.com/a44c6a2736f888102182fcfe6d20f9087e65a658f641734752a85cc19e097293/image-png/image.png)

And then next is the top side, which contains a pad for me to solder on a wire going to foil underneath the plastic casing for the capacitive touchpad. This also has all of the eight lines arranged in a circle with their respective capacitors:

![](https://fabricate.hackclub-assets.com/c6b4b7ca3c5fe4b09351d948a5f5da61817c9d49b1f739fd7742054c87a5f762/image-png/image.png)

**Total time spent: 5h 30m**

# December 9, 2026 (entry 5): Routed PCB
<!-- fabricate:entry 5659 -->

I started to route the PCB. I chose four layers. I initially tried with just two layers but because I had those antenna traces that needed to be on one singular layer, it got way too crowded and difficult. I had to switch to four layers. This also helped me be a bit more organized and it helped me keep my trace at a reasonable width to carry power and data as well:

Top layer:
![](https://fabricate.hackclub-assets.com/35e76bd580970102b2247ee9704d35630aac1415c06245a9c3a775d7ac9a5456/image-png/Screenshot%202026-12-09%20at%209.27.24%E2%80%AFPM.png)

Bottom layer:
![](https://fabricate.hackclub-assets.com/3bdd58b6d432f87ac3d1ac062916a7f9e583d9cebc1c9c9c9c7c3ea0f4cc9cdf/image-png/image.png)

Inner 1:
![](https://fabricate.hackclub-assets.com/60aeb9831897a511d4b9439bbb83bb478f7755f3d3d5952cb6669c10aa1616b8/image-png/Screenshot%202026-12-09%20at%209.27.58%E2%80%AFPM.png)

Inner 2:
![](https://fabricate.hackclub-assets.com/aa5a9ff0d0ecf3c36ed5f44f6d2c465ba9f2a5f3a060f672149814ac5d1e7010/image-png/Screenshot%202026-12-09%20at%209.28.16%E2%80%AFPM.png)

**Total time spent: 4h 30m**

# December 10, 2026: Wrote the firmware
<!-- fabricate:entry 5768 -->

I wrote the firmware and I configured it so that on first wake it connects to your predetermined Wi-Fi and it gets the synced NTP time. Then it disconnects from the Wi-Fi and it uses the internal clock to keep the time while the ESP32 is in low-power mode.

When you press the capacitive touch button (which you might have to configure in the settings for your specific plastic and dimensions), it wakes the ESP32 and it shows the hour. When you press the button again it shows the minutes and then when you press it again it shows the seconds. Pressing it one final time turns it off and goes back to this deep sleep, still keeping track of the time using the internal quartz clock.

![](https://fabricate.hackclub-assets.com/dd1a535914df086d08fc918596857e02c738cf13634ed7c01d8565b54754bc08/image-png/image.png)

**Total time spent: 2h 30m**

# December 10, 2026 (entry 2): Designed case
<!-- fabricate:entry 5790 -->

I designed the case in Onshape based on my previous mockup. I adjusted it to fit the board. I adjusted the design to fit my board with the cutout for a USB-C port and separators between the LEDs in the case and the capacitive touchler (to make sure that the light does not bleed through).

I made sure it stays in the correct place and doesn't rotate because I added that little edge at the bottom, which helps keep it upright inside the case. Then I added about 5.2 mm of space to attach this battery I found and I modeled it after this cheap AliExpress watchband, which I already had on hand:

![](https://fabricate.hackclub-assets.com/bb9b0ca93f03984058d17235cc5fea06a3a1d31eac6f18eef4c1fa2fa4b9d546/image-png/image.png)

![](https://fabricate.hackclub-assets.com/71bc366040b459aec3cc8d77278fa807be154916325e1596d77b28924a79d265/image-png/Screenshot%202026-12-10%20at%208.49.28%E2%80%AFPM.png)

chosen battery:
![](https://fabricate.hackclub-assets.com/965604e4118da6ce485aeec9ec1be51d09bcacf744c9d8c5d646821a0494e08e/image-png/image.png)
The 501220 LiPo (12 × 20 × 5 mm, 80 mAh) is about the largest standard cell that fits on the back of the PCB without covering the USB-C connector. It sits flat, stays inside the round edge, and leaves the solder pads and antenna clear. Because the watch sleeps at only microamps, it should last an estimated 2.5–3.5 weeks at about 50 time checks a day. It's also cheap (about €9 for 2) and its leads solder straight to the battery pads.

band:
![](https://fabricate.hackclub-assets.com/bbf47275315258342bd597e6fbe96e557fc62ad252f6cd597509fb8134ec35de/image-png/image.png)

**Total time spent: 2h**

# December 10, 2026 (entry 3): Created the GitHub repo.
<!-- fabricate:entry 5793 -->

I created the GitHub repo and wrote all of the documentation for it. I uploaded all the CAD, firmware, images, and PCB files, as well as the journal, readmes, etc. I added my watch render and this took quite some time. 

![](https://fabricate.hackclub-assets.com/8df77d6a5c39f87638c08a479428781de98820daefc9003eabf126854d126377/image-png/image.png)

**Total time spent: 3h 30m**

# December 21, 2026: Fixed brought up issues.
<!-- fabricate:entry 7265 -->

Seems like I forgot to put in the AliExpress card screenshot, so I put that in. Also, I took a screenshot of the full JLCPCB cart.

The reason why it's so expensive is because it needs standard assembly, because the components are so small to fit in such a small form factor, as well as because their components are placed on both sides. One side has the lights, and the other side has all the other main electronics responsible for charging the battery, the ESP32, and the USB-C port. That's why it's unusually high, although I did take as many cost-saving measures as possible. 

I also tidied up my schematic to make it a bit more readable:
![](https://fabricate.hackclub-assets.com/68c8bac9727d3a981f839f1b10355d203fd31c0b9c21ab0ab5ecda076f319753/image-png/schematic_photo.png)

**Total time spent: 1h**
