
console.log("Lets write javascript");
let currentSong = new Audio();
let songs;
let currFolder;




function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(remainingSeconds).padStart(2, '0');

  return `${formattedMinutes}:${formattedSeconds}`;
}






async function getSongs(folder) {
  currFolder = folder;
  let a = await fetch(`http://127.0.0.1:5500/${folder}/`);
  let response = await a.text();

  // Create a virtual DOM
  let div = document.createElement("div");
  div.innerHTML = response;


  // Extract links
  let anchors = div.getElementsByTagName("a");
  songs = [];
  for (let i = 0; i < anchors.length; i++) {
    let href = anchors[i].href;
    if (href.endsWith(".mp3")) {

      // for & sign we use this code 

      songs.push(decodeURIComponent(href.split("/").pop()));


    }
  }


  



  //show all the songs in playlist
  let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0]
  songUL.innerHTML = ""
  for (const song of songs) {
    songUL.innerHTML = songUL.innerHTML + `<li><img class="invert" width="34" src="img/music.svg" alt="">
                            <div class="info">
                                <div> ${song.replaceAll("%20", " ")}</div>
                                <div>Diksha</div>
                            </div>
                            <div class="playnow">
                                <span>Play Now</span>
                                <img class="invert" src="img/play.svg" alt="">
                            </div> </li>`;
  }




  //Attach an event listener to each song
  Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
    e.addEventListener("click", element => {

      playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim())

    })
  })
return songs

}

const playMusic = (track, pause = false) => {
  currentSong.src = `/${currFolder}/` + track;  // load the new song
  if (!pause) {
    currentSong.play()
    play.src = "img/pause.svg"
  }
  document.querySelector(".songinfo").innerHTML = decodeURI(track.trim());

  document.querySelector(".songtime").innerHTML = "00:00 / 00:00"

};

// async function displayAlbums() {
//     console.log("displaying albums")
//     let a = await fetch(`/songs/`)
//     let response = await a.text();
//     let div = document.createElement("div")
//     div.innerHTML = response;
//     let anchors = div.getElementsByTagName("a")
//     let cardContainer = document.querySelector(".cardContainer")
//     let array = Array.from(anchors)
//     for (let index = 0; index < array.length; index++) {
//         const e = array[index]; 
//         if (e.href.includes("/songs") && !e.href.includes(".htaccess")) {
//             let folder = e.href.split("/").slice(-2)[0]
//             // Get the metadata of the folder
//             let a = await fetch(`/songs/${folder}/info.json`)
//             let response = await a.json(); 
//             cardContainer.innerHTML = cardContainer.innerHTML + ` <div data-folder="${folder}" class="card">
//             <div class="play">
//                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
//                     xmlns="http://www.w3.org/2000/svg">
//                     <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"
//                         stroke-linejoin="round" />
//                 </svg>
//             </div>

//             <img src="/songs/${folder}/cover.jpg" alt="">
//             <h2>${response.title}</h2>
//             <p>${response.description}</p>
//         </div>`
//         }
//     }

// Load the playlist card is clicked
 

  






async function displayAlbums() {
  try {
    // Fetch the list of folders from /songs/
    let res = await fetch(`http://127.0.0.1:5500/songs/`);
    let text = await res.text();

    // Parse the HTML to get <a> tags
    let div = document.createElement("div");
    div.innerHTML = text;
    let anchors = Array.from(div.getElementsByTagName("a"));

    let cardContainer = document.querySelector(".cardContainer");

    for (let e of anchors) {
      if (!e.href.includes("/songs/")) continue;

      let parts = e.href.split("/").filter(Boolean);
      let folder = parts[parts.length - 1];
      if (folder === "songs") continue; // Skip main songs folder

      try {
        // Fetch the info.json for each folder
        let resJson = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
        if (!resJson.ok) {
          console.error(`❌ info.json not found in folder: ${folder}`);
          continue;
        }
        let json = await resJson.json();

        // Build card dynamically
        let card = document.createElement("div");
        card.classList.add("card");
        card.dataset.folder = folder;
        card.innerHTML = `
          <div class="play">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none"
                xmlns="http://www.w3.org/2000/svg">
              <circle cx="24" cy="24" r="24" fill="#1ed760" />
              <path d="M17 34V14L33 24L17 34Z" fill="black" stroke-width="2" stroke-linejoin="round" />
            </svg>
          </div>
          <img src="songs/${folder}/cover.jpg" alt="">
          <h2>${json.title}</h2>
          <p>${json.description}</p>
        `;
        cardContainer.appendChild(card);

        console.log("✅ Metadata for", folder, ":", json);
      } catch (err) {
        console.error("⚠️ Error fetching JSON for folder:", folder, err);
      }
    }

    // Add click event listener to all cards
    Array.from(document.getElementsByClassName("card")).forEach(card => {
      card.addEventListener("click", async (event) => {
        let folder = event.currentTarget.dataset.folder;
        console.log("Card clicked for folder:", folder);
        songs = await getSongs(`songs/${folder}`);
        playMusic(songs[0])
      });
    });

  } catch (err) {
    console.error("❌ Error fetching songs list:", err);
  }
}






async function main() {
  // Get the list of all the songs
  await getSongs("songs/ncs");
  playMusic(songs[0], true)

  //Display all the albums on the page
  displayAlbums()



  //Attach an event listener to play, next and previous
  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play()
      play.src = "img/pause.svg"
    }
    else {
      currentSong.pause()
      play.src = "img/play.svg"
    }
  })

  // Listen for timeupdate event
  currentSong.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)
      } / ${secondsToMinutesSeconds(currentSong.duration)}`
    document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
  })

  // Add an event listener to seekbar
  document.querySelector(".seekbar").addEventListener("click", e => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = ((currentSong.duration) * percent) / 100
  })

  // Add an event listener for hamburger
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0"
  })


  // Add an event listener for close button
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%"
  })



  // A variable to keep track of the current song's number
  let currentSongIndex = 0;

  // Function to play a song by its number
  const playSongByIndex = (index) => {
    // Check if the index is valid
    if (index >= 0 && index < songs.length) {
      // Play the song at that number
      playMusic(songs[index]);
      // Update our number to the new one
      currentSongIndex = index;
    }
  };

  // Next button
  next.addEventListener("click", () => {
    currentSong.pause();
    // Increase our song number by 1
    playSongByIndex(currentSongIndex + 1);
  });

  // Previous button
  previous.addEventListener("click", () => {
    currentSong.pause();
    // Decrease our song number by 1
    playSongByIndex(currentSongIndex - 1);
  });

  // Add an event to volume
  document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
    console.log("Setting volume to", e.target, e.target.value, "/ 100")
    currentSong.volume = parseInt(e.target.value) / 100;
    if (currentSong.volume >0){
            document.querySelector(".volume>img").src = document.querySelector(".volume>img").src.replace("mute.svg", "volume.svg")
        }
  })


  //Add event listener to mute the track
document.querySelector(".volume>img").addEventListener("click", e=>{
  if(e.target.src.includes("img/volume.svg")){
    e.target.src = e.target.src.replace("volume.svg", "mute.svg")
    currentSong.volume = 0;
     document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
  }
  else{
      e.target.src = e.target.src.replace( "mute.svg","volume.svg")
    currentSong.volume = .10;
     document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
    
  }
})
}
main()








