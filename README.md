<div align="center">

<a href="https://last-train.dcysetiawan.com"><img src="images/preview.webp" width="100%" alt="A cosy green train compartment at night with a flip clock, a radio and an orange cat in a conductor's hat. The window passes from Soup Junction to a smiling sunrise at a station called Done."></a>

# Last Train to Done

**A focus timer that is also a night train. Work until the next station, then look out of the window.**

<a href="https://last-train.dcysetiawan.com"><img src="images/play.png" height="80" alt="Board the train"></a>

**[last-train.dcysetiawan.com](https://last-train.dcysetiawan.com)**

<sub>Runs in the browser. No account, no ticket needed.</sub>

</div>

## How to ride

1. Write down up to three things to do. The first open one is what this ride is for.
2. Choose a length: 25 minutes, 50 minutes, your own, or an open ticket that counts up.
3. Pull the lever. The train leaves, and Biscuit the ticket inspector goes to sleep.
4. When you arrive, take your break. There is something odd on the platform, and you can poke it.

In a hurry? Pick the 1 minute ride, just to see a station.

## Calling at

| Stop | Station notice |
| --- | --- |
| **Upper Yawning** | *The station master is awake. In principle.* |
| **Lost Umbrellas** | *Every umbrella ever left on a train lives here now. They seem happier.* |
| **Odd Sock Halt** | *Platform 1 for left socks. Platform 2 is also for left socks.* |
| **Soup Junction** | *Change here for tomato. The duck is not for sale.* |
| **Herring Central** | *The 02:14 is delayed. Nobody here can blink about it.* |
| **Moon Repairs** | *Closed for polishing. Please use the stars until further notice.* |
| **Done** | *End of the line. The sun has been waiting up for you.* |

<table>
<tr>
<td width="50%"><img src="images/ride.jpg" alt="The compartment during a ride, with 17 minutes on the clock and the cat asleep"><br><b>During the ride.</b> Rails, rain and radio, each with its own volume. Pull the blind down if the view is too good.</td>
<td width="50%"><img src="images/done.jpg" alt="The train at Done, with a smiling sun and confetti outside the window"><br><b>At the end of the line.</b> Souvenirs from the stops hang in your window, and the logbook remembers the ride.</td>
</tr>
</table>

## How it's made

- **Three.js** and plain JavaScript, with no build step.
- **No model files and no audio files.** The compartment, the cat, the stations and the sounds are all made in code.
- **Easy on your laptop.** The room is drawn once and reused, only the view outside keeps moving, and with the blind down it almost stops drawing.
- **Your work stays yours.** Tasks and rides are saved in your own browser and never sent to a server.

## Run it yourself

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/dcysetiawan/last-train.git
cd last-train
npm install
npm start
```

Then open [localhost:3000](http://localhost:3000). There is no build step: change a file in `site/`, refresh, and it's there. You need to be online, because Three.js and the fonts come from a CDN.

```text
site/
├── index.html
├── style.css
└── js/
    ├── timer.js       the timer, tasks and logbook. Knows nothing about 3D
    ├── cabin.js       the compartment, its props and Biscuit the cat
    ├── outside.js     sky, scenery, rain and tunnels
    ├── stations.js    the seven stops and their souvenirs
    ├── main.js        camera, buttons, panels, arrivals and the opening
    ├── audio.js       rails, rain, radio and chimes
    ├── kit.js         shape helpers
    └── loader.js      the station board while the page loads
```

## Licence

[MIT](LICENSE). Clone it, change it, make something new with it.

<br>

<img src="images/footer.svg" width="100%" alt="A small night train crossing the hills in the rain">

<div align="center">
<sub>Made by <a href="https://dcysetiawan.com">Setiawan</a></sub>
</div>
