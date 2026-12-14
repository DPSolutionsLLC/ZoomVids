# Hymn Playlist: hosting on Firebase

This folder is ready to deploy. `public/index.html` is the whole app.

## One-time setup

1. Go to https://console.firebase.google.com and create a project (any name, e.g. `hymn-playlist`). Google Analytics is not needed. The free Spark plan is enough; Hosting does not need billing.
2. Install the Firebase tools if you don't have them: `npm install -g firebase-tools`
3. Sign in: `firebase login`
4. `.firebaserc` already points at the project `zoommedia-e2d78`. Only if you deploy to a different project, replace that ID with yours (shown in the Firebase console under Project settings).

## Deploy (and redeploy after any update)

From this folder:

    firebase deploy --only hosting

Firebase prints the site link: `https://zoommedia-e2d78.web.app`. Bookmark it on the streaming computer.

## First use

1. Open the link in **Chrome or Edge** (folder linking does not work in Firefox or Safari).
2. Press **Choose music folder** and pick your music folder, for example the one in Google Drive for desktop (`G:\My Drive\...`). Allow the browser to view and edit files there.
3. The app plays straight from that folder. It writes one small file into it, `hymn-playlist-data.json`, holding your playlists, on-screen details, used dates and hymn numbers. Don't delete that file.

**When the browser and the folder disagree.** If you choose a folder whose data file holds projects, and this browser holds only the sample, the folder's projects load. If both hold projects and they're different (for example on a new computer), the app shows both with their last-saved dates and asks which to keep. The one you don't keep is saved in the music folder as `hymn-playlist-data.backup-<date>.json` (`karaoke-data.backup-<date>.json` on the Karaoke page); the newest 5 are kept. **Cancel** leaves the folder unlinked and changes nothing. If the data file can't be read, the app says so and leaves it alone.

When you come back, Chrome may ask you to allow the folder again: press **Reconnect** in the Library. Choosing "Allow on every visit" stops the question.

**Saved playlists.** Type a name in the box at the top and the playlist is kept in the **Open** list. From then on it saves itself after every change; the note beside the name says **Saved**. An unnamed playlist is still kept in this browser, but it isn't in the list. Changing the name renames the saved playlist, and asks first if that name is already taken. **Save a copy** makes "<name> copy" and opens it, so the original stays as it was. **Delete saved** asks first, then leaves what's open without a name. Undo doesn't change the name. Saved playlists travel in `hymn-playlist-data.json` with everything else.

**Finished projects.** **Mark finished** sits next to **Save a copy** and marks the open playlist (or karaoke project) as done. Press **✓ Finished** to put it back in progress. The **Open** list shows finished ones in their own **Finished** group, with a ✓. If you change a finished one, a small note offers **Keep finished** or **Mark in progress**, and it won't ask again until you open it again. A copy starts in progress. Undo doesn't change the mark.

**Export file name.** The file name box in Export fills itself with the playlist name and next Sunday's date (or the "used on" date, when you change it), and follows along when you open, rename or copy a playlist. An unnamed playlist exports as `sacrament-` and the date. To use your own name, type it in the box: a **Remember this name for this playlist** tick box appears. Tick it and that name is kept for this playlist, still with the date added; leave it unticked and the name is used once, then the box goes back to the playlist name. **Use automatic name** goes back to the playlist name. Undo doesn't change it.

The folder can also hold videos (.mp4, .mov, .m4v, .webm) and pictures (.jpg, .png, .webp); see **Pictures and video clips** below.

New downloads: drag them onto the page (they're copied into the folder you have open in the Library), or put them in the folder yourself and press **Rescan**. When you switch back to the app, it checks your music folder again on its own, so files you added, moved or removed show up without pressing anything. **Rescan** still does the same by hand.

The motion background and still graphic are still kept in the browser. Keep the original files in your Drive so you can pick them again if needed.

**Background.** Under **Background**, **Color** is a plain color behind the titles (it replaces Plain dark, and older playlists keep the same look). Choose **Fade, top to bottom** to go from a top color to a bottom color, or **Flat** for one color. Pick a color with the color box, a ready-made swatch, or **Recent** (your last 8 colors, which travel with your music folder). Swatches and recent colors go to the color box you clicked last, which has a colored outline. The color is saved with each playlist and in the exported video. When a motion background or graphic isn't available, the Color background is used. On a light color, give your text a **Dark box** or **Soft outline** so it stays readable.

**On-screen details.** **On-screen details** sets what shows on screen while a song or talk plays. It's saved with the recording, so it carries over to future mixes. Use **Previous**, **Next** or the list at the top of the window to go through every song, talk and video clip on the timeline, songs first, then talks, each from left to right. Moving to another recording saves the one you were on. **Cancel** only throws away changes to the recording showing now.

### Source links and missing files

Every recording in the library can keep the web link it came from. Press ⋯ on its row, paste the address into **Source link**, and **Open** takes you back there. A talk with an on-screen **Link** uses that link when it has no source link of its own.

This lets you delete large files, such as Conference videos, to save space. A recording whose file is gone but has a link is listed under **Missing files** at the bottom of the library, with the folder it was in and **Open link**. Download it again into the same folder and it comes back with its link, on-screen details, used dates and trims. If the new download's size is a little different, the app asks "Is this the same recording?" Press **Yes, same recording** to reconnect it, then check its trim. **Don't list** takes a recording off the Missing files list without losing its details.

### Placing text

Every text item sits in a box. Select a text, then drag inside its box in the preview to move it, or drag an edge or corner to resize it. Lines wrap at the box edges. **Line up** sets left, centered or right, and **Up and down** sets top, middle or bottom. Text shrinks to fit the box, down to a smallest readable size; **Largest size** is as big as it gets. The editor shows the size it's actually showing at, for example "Showing at 58 px", so you can match items by number. Tick **Fixed size** to keep the text at exactly the size you set: it still wraps at the box edges but never shrinks. If the text is then too long for its box, it runs past the box and both the editor and the item's row in the list say **Doesn't fit**. The **Top**, **Upper third**, **Center** and **Lower third** buttons move the box without resizing it. **Left**, **Top**, **Width** and **Height** under **Place on screen** set the box exactly, in % of the screen.

**Behind the text** sets what's drawn behind the letters: **Nothing**, a **Soft shadow**, a **Soft outline** (an even glow around every letter that keeps light text readable on a bright background; set its color, opacity, width and softness), a **Solid outline** (a crisp edge around every letter, like classic karaoke; set its color and **Thickness**) or a **Dark box** (set its color and opacity). New text starts with the look of the last text you edited. In karaoke, new lyric slides use the song's own look instead (see Song settings).

**Fonts.** The **Font** menu has eight fonts chosen to read well on a stream: Clean (Figtree), Atkinson Hyperlegible, Source Sans and Montserrat, and Classic (Libre Caslon), Lora, Merriweather and Libre Baskerville. Tick **Bold** or **Italic** under it. A box is greyed out when the font doesn't come in that style (Libre Caslon has no bold italic, for example). To use another font, find it on [fonts.google.com](https://fonts.google.com), choose **Add a font…** at the bottom of the menu, and type its name as shown there, or paste its link. It's added to the menu under **Your fonts** and saved in your music folder's data file, so it's there on any computer that uses that folder. **Remove** takes it out of the menu; texts that used it switch to Clean. Fonts need an internet connection the first time they're used, and an export stops with a message if a font can't be loaded.

While you drag or resize a box, faint blue outlines show every other text, scripture and song or talk title that will be on screen at any point during that item's time, so you can keep them apart. Dragging the song and talk title position shows the outlines of the texts that overlap any title. The outlines go away when you let go and never show in the video.

### The text list

Each row in **Your text on screen** shows one line. The arrow on the right shows the whole text, and **Collapse all** closes every row you opened. Clicking a row opens its settings right under it, with **Done** at the top and the bottom. The list is in the same order as the text rows on the timeline, and a new text slots in by its start time, both in the list and on the timeline.

To remove several at once, tick their rows (or **Select all**) and press **Remove selected**. Ctrl+click (⌘+click on a Mac) a row, or a text block on the timeline, to tick it. While anything is ticked, clicking a row ticks it instead of opening it. **Delete** removes the ticked items and **Esc** clears the ticks. Removing always asks first. To remove a single item, open it and press **Remove this text**.

**Moving several at once.** Tick the items, then drag any ticked block on the timeline, or use the arrow keys or the **‹ 1 s** / **0.1 ›** buttons. They all move by the same amount, so the gaps between them stay the same. Locked items, items shown for the whole video, items that start at 0:00 and items tied to a song or talk stay put, and the bar under the timeline says how many stayed and why. Nothing moves before 0:00.

**Changing when a text starts.** Drag the left end of a text block to make it start earlier or later; its end stays where it is. Texts that are locked, show for the whole video, start at 0:00, are tied to a song or talk, or start right after the previous text have no left grip. One **Undo** puts it back.

**Rows on the timeline.** Drag a text block or a group's bar up or down to put it on another row. The other rows shift to make room, and a line shows where it lands. Ctrl+click (⌘+click) several texts first to move them together; they land side by side. A group moves as one block. Inside an open group, dragging one of its texts up or down only reorders the group. Holding **Shift** while dragging locks the drag to one direction, rows only or time only, and also turns snapping off. Locked texts can still change rows; only their time is fixed. **Sort by start** (next to the zoom buttons) lines the rows up with the earliest start on top. Rows only change how the timeline and the list are laid out: which text is drawn on top in the video stays the same. One **Undo** reverses a row drag or a sort.

**Lining up rows.** Select one text block and three buttons appear in the bar under the timeline. **Next line** (the blue button) does what Pull next row up does, then selects the block it pulled and scrolls the timeline to it, so on the karaoke page you can press **Record this line** straight away; if the row below is already in place, it just selects it. In a collapsed group it selects the text that starts first. One **Undo** puts the move back, and the selection stays on the new block. **Pull next row up** moves the row just below so it starts right where the selected text ends. **Line up rows below** does the same all the way down, like stair steps: the next row starts where the selected text ends, the row after that starts where that row ends, and so on to the bottom, with no overlap. The selected text never moves. A collapsed group moves as one block and keeps the gaps between its texts; in an open group, each text lines up on its own row. Locked texts move too and stay locked. Texts tied to a song or talk, shown for the whole video, started at 0:00, or linked to the text before or after lose that setting so they can move, keep the length they were showing, and the bar says which ones changed. Timed lyric words move with their slide. All three buttons are greyed out on the bottom row and while recording. One **Undo** reverses a press.

**Sort lines** (karaoke page). After a big lyric edit and **Update**, a group's rows can end up out of order. Select any text block in the group, or click the group's bar on the timeline, and press **Sort lines** in the bar under the timeline. The group's rows are put back in lyric order, top to bottom: Line 1, Line 2, Line 3 and so on, matching the line labels. No start time or length changes, and only that group's rows move. Texts that aren't lyric lines go to the bottom of the group. A collapsed group is sorted too, so it's in order when you open it. One **Undo** puts the old order back. The button is greyed out while recording, when the group has only one block, and when its rows are already in order. It only shows when every selected block is in the same group.

**Editing several at once.** Tick the items and press **Edit selected** (above the list, or in the bar under the timeline). The settings open above the list, and only what you change is copied to all of them; everything else stays as it was on each item. Where the ticked items differ, the setting says **Mixed**. The text itself, **Starts at** and **Show during** are set one item at a time. Timing changes skip locked items, items shown for the whole video, items tied to a song or talk, and items where another setting already decides that timing, and a note says how many stayed and why. Look and box changes apply to all of them. Scripture settings are off when scriptures and plain text are ticked together. The **Tick:** buttons replace the ticks with **All scriptures**, **All my own text**, **Hidden**, **Showing**, or **Same look as the open one** (the same font, bold and italic, size, Fixed size, color and what's behind the text). One **Undo** reverts a whole bulk change.

**Hiding.** Press the eye on a row (or **Hide selected**) to hide an item. It stays on the timeline, dimmed with a dashed edge, and keeps its place in the timing, but it isn't shown in the preview or the video. Press the eye again to show it.

**Groups.** Tick items and press **Group selected**, then type a name and press Enter. A group is a heading in the list that you can open and close, with an eye to hide or show the whole group. On the timeline, drag the group's bar to move all of it, or click the bar to tick its items. For a group of other texts, **Duplicate** makes a copy at the same times (for example "take 3" from "take 2") and hides the original, so you can try a different set and switch between them. (A lyrics group works differently: see Changing the lyrics.) **Ungroup** keeps the items; **Remove group and its items** deletes them (it asks first). Inside a group, "Start right after the previous text" and "Keep showing until the next text starts" look only at texts in the same group. To take one item out, open it and press **Take it out of the group**.

**Collapsing a group.** Press the arrow on the group's heading in the list, or on its bar on the timeline, to collapse it. The list then shows just the heading, and on the timeline the whole group fits on one row with all its texts on a single lane. The arrow does the same in both places. Clicking a text in a collapsed group opens its settings under the heading, and the group stays collapsed. Drag the bar to move a collapsed group; its texts can still be dragged left or right in time. Collapsed groups are remembered with the playlist and aren't an **Undo** step.

**Stretch or squeeze a group.** Drag either end of a group's bar on the timeline to make the group start earlier or later, or end earlier or later. The texts rearrange to fill the new length, following the group's **Fill** choice in its heading in the list:

- **Evenly spaced**: the first starts at the start, the last ends at the end, with equal gaps of at least 2 seconds.
- **One after another, finish early**: back to back, each crossfading into the next. Any time left at the end stays empty.
- **One after another, stretched to fill**: back to back with crossfades, and each stays on screen longer so they fill the whole length. This turns off "Show for as long as it takes to read" on those texts. Squeezing the group again, or picking another choice, gives them back their own length.

A group can't be squeezed shorter than its texts need, and it can't start before 0:00. Changing **Fill** or pressing **Reset** arranges the texts once. After that you can nudge any text by hand and it stays put. Texts that are locked, show for the whole video, start at 0:00, or are tied to a recording stop the group from being arranged, and a note says which. "Start right after the previous text" and "Keep showing until the next text starts" are turned off inside the group when it's arranged, because the group's choice now decides the timing. Hidden texts keep their place. One **Undo** reverses a whole drag, Fill change or Reset.

### Scriptures on screen

Under **Your text on screen**, press **Add scriptures or a list**, choose **Scriptures**, and type or paste references such as `John 3:16, Moroni 10:4, D&C 4:2, Alma 32:21-23`. Full book names and the usual abbreviations both work. Each reference becomes one block on the timeline, and you choose how it plays:

- **All at once** shows every verse together.
- **One verse at a time** shows each verse in turn, crossfading from one to the next.
- **Build up verse by verse** adds each verse under the ones before, and the earlier ones stay.

You can change this later in the text editor. Each verse starts on its own line with a small raised verse number (a single verse has none). The full reference, for example `Luke 3:10–15`, shows at the bottom or, if you choose **Reference at the top**, above the verses. It's the same size as the verses and shrinks with them, and a long reference wraps onto a second line. Selecting a one-verse-at-a-time passage shows its longest verse in the preview, so you size the box for the worst case. A reference with a typo is listed with the reason and left in the box to fix; the others are still added. Tick **Add them as a group** to put them on the timeline as one new group, back to back with crossfades, ready to stretch. Type a name, or leave it empty for "Scriptures 1" (or "Text 1" for your own lines). The box starts unticked each time you open the panel, and **Add to the tap queue** ignores it. Playlists made before this keep their separate verse items.

### Tap to place

In the same panel, press **Add to the tap queue** instead of **Put on the timeline**. You can also queue your own messages: choose **My own text, one per line**. Then play the mix and press **Enter** (or **Place next**) at each moment you want the next item to appear. Playback keeps going. If the item before is still showing, it fades out as the new one fades in. **Backspace** undoes the last tap and puts that item back at the front of the queue. When the preview is floating, it has its own **Place next** button. A scripture passage is one entry in the queue, and one **Enter** places the whole passage.

**Preview sizes.** When the preview is floating, **Phone** shrinks or grows it to about the size of the video on a phone turned sideways, so you can check the text is readable for people watching on a phone. To match your own phone, hold it up to the screen, drag the preview to the same size, then press **Save…** and **Phone**. Phone remembers that size, also after closing the browser; to change it, save again. **1** and **2** remember other sizes you like: press **Save…** then **1** or **2** to store the current size, and press **1** or **2** later to go back to it. An empty **1** or **2** saves on the first click. Sizes change the width only, and the preview stays where it is. The buttons sort themselves from the smallest size to the biggest, so you can see where Phone falls between 1 and 2; a 1 or 2 with nothing saved yet comes last.

### Floating panels

Every main section has a **Float** button: the timeline (at the end of its zoom buttons), the library, order of music, spoken clips, on-screen text, your text on screen, pictures and video, song and talk titles, talk references, scripture collection, mix settings and export. A floating section stays where you put it while you scroll the page, and keeps working as usual: you can still drag, select and play on a floating timeline, and keyboard shortcuts still work.

- **Move** a panel by dragging its header bar. **Resize** it from the bottom-right corner (or focus the corner and use the arrow keys).
- Panels **snap** to the window edges and to each other when they come within 12 px. Keep dragging past that and they let go, so panels can overlap.
- **Click** a panel to bring it to the front.
- **Put back** in a panel's header returns it to its place in the page. **Reset layout**, at the top next to Undo, puts every floating panel back at once. It only shows while something is floating.
- A section that floats out of another one (for example Your text on screen out of On-screen text) leaves a small note behind, and Put back always returns it to the right place.

The preview floats the same way and keeps its own controls and sizes (see Preview sizes above).

The layout is saved in this browser and comes back when you open the app again. It belongs to this computer only: it's not copied into the music folder's data file, and moving panels never counts as a change to undo. If the window is smaller than your layout, panels are shrunk and nudged into view without losing their saved spots; make the window bigger again and they go back where they were.

### Karaoke workspace

The same app has a second workspace for sing-along videos at `https://zoommedia-e2d78.web.app/karaoke`. The **Karaoke** button at the top of the hymn side takes you there, and **Hymn Playlist** takes you back. Your work on each side is saved before you switch.

Karaoke keeps its own music folder, library, saved projects and settings. Link a different folder there with **Choose music folder**. Karaoke saves into `karaoke-data.json` in that folder, next to your songs. Don't delete it: it holds your karaoke projects. The hymn side keeps using `hymn-playlist-data.json` in its own folder, and neither side ever reads the other's file.

Added Google Fonts, recent background colors and the floating panel layout are also separate for each side. Backgrounds, pictures and video clips, text boxes, Undo and Redo and floating panels all work the same in both.

Karaoke hides the parts that only make sense for sacrament meeting: the Hymn checklist, Talk references to send, the Scripture collection, Mark as used on export, the library's Show filter and the two "used" sorts. Exports are named after the project and today's date, or `karaoke-` and today's date before the project has a name.

**Project folders (karaoke).** Keep your songs in folders, such as "2026 songs" and "2027 songs". The picker beside **Open** chooses which songs Open lists: **All songs**, **No folder**, or one folder, each with a count, like "2026 songs (12)". Open still splits them into In progress and Finished. Under All songs, a name used in more than one place shows where each lives, like "Silent Night (2026 songs)". A newly named song goes into the folder you picked (or No folder under All songs), and **Save a copy** stays in the original's folder. The **Folder** box next to the save note moves the open song; it shows once you have a folder. **Projects** opens a window to make, rename and delete folders and move songs between them; fold a folder with its arrow. Song names only need to be different within a folder, so two folders can each have a "Silent Night". Moving a song into a folder that already has one with that name is refused. Deleting a folder asks first and never deletes songs: they move to No folder, and one that clashes with a name already there becomes "Name (Folder)". Folders travel in `karaoke-data.json`; the picker choice and which folders are folded stay in this browser. Folder changes aren't Undo steps. Songs saved before folders existed start in No folder.

**Project length.** Project length is automatic: it ends when the last song, text, picture or animation ends. Hidden texts don't count. Text set to run to the end follows that end. There is no Length to cover on this page, and export always stops at the end. The pill at the top shows it, for example *Project length 3:20*. Export still needs at least one song or recording.

You can have both open in two tabs at once. Each keeps its own work. Two tabs on the *same* side still share one working copy, as before.

**Song tracks.** In karaoke, each song in **Order of music** can have two tracks that play together, usually the version with vocals and the instrumental. Press **Tracks** on a song to open its Tracks window. **Track 1** is the song you added. For **Track 2**, choose another file from your library under **Add a second track…** and press **Add**.

- **Lining up.** Adding Track 2 lines it up with Track 1 automatically, usually to within about 20 ms. If it can't find a match, it says so and leaves the offset as it was. That can happen when the two files are different edits or in different keys. **Line up automatically** tries again at any time.
- **Fine-tuning by ear.** Press **Play** and nudge Track 2 with **−0.1 s**, **−0.01 s**, **+0.01 s** and **+0.1 s**, or type the offset in seconds (such as `1.234` or `-0.5`) and press Enter. You hear each change straight away. The sentence under the offset says what it means, such as "Track 2 is moved 1.234 s earlier". **Hear** plays Both, Track 1 or Track 2, only in this window, and doesn't change the song.
- **Waveforms.** Track 1 is drawn on top and Track 2 below, shifted by the offset, so matching beats line up. **Whole song**, **10 s** and **2 s** zoom in. Click the waveforms to listen from there.
- **Each track has its own settings.** **Sound** turns its sound on or off, and **Volume** turns it up or down in dB. **Vocal / Instrumental / Not set** marks which is which. A file with "instrumental", "karaoke", "accompaniment", "backing" or "no vocals" in its name is marked for you. The marks decide what goes into each version when you export (see Two versions).
- **Music videos.** A video added to Order of music fills the screen behind the words. On a video track, **Show the picture** turns its picture on or off, and **Picture…** opens it in Pictures and video clips to move or resize it. If Track 1 already shows a picture, a video added as Track 2 starts with its picture off, so two full-screen pictures don't stack. You can show one track's picture while hearing only the other.
- **Muting from the timeline.** Select a song on the timeline and press **Mute** under it, or press **M**. A song with two tracks has a button for each, such as **Mute vocal** or **Mute track 2**. This is the same setting as **Sound** in Tracks. **M** on a two-track song unmutes both tracks if either is muted, and mutes both only when both are playing. A muted song shows a crossed-out speaker on the timeline.
- **Swap tracks** makes Track 2 the main track, so you can trim the song from that track's point of view. The song sounds the same after a swap.
- The two tracks always move together. Moving the song, reordering, changing a crossfade, trimming and swapping all keep them in sync. On the timeline, a song with two tracks shows **+ 2** and a stripe along the bottom, and a song whose Track 1 sound is off looks faded.
- Each change in the Tracks window is one step for Undo.

**Song lyrics.** In karaoke, each song keeps its words in one place: **Song settings → Lyrics**. Pick the song at the top, paste the whole song's words into the box and press **Make slides**. You get one slide per verse or chunk. A few simple marks shape the slides:

- A **blank line** starts a new slide. A single line break stays a new line on the same slide.
- **`Glo-ri-a`** splits a word into syllables. On screen it still reads "Gloria". The syllables will be used later to time and highlight the words.
- **Mark all** (or **Mark selection** when you've highlighted some words) adds the syllable dashes for you, so `Gloria` becomes `Glo-ri-a`. It only changes the text in the box: check the result and fix any word by hand, then press Make lines, Make slides or Update. Words you already marked, one-syllable words, part tags and `[Chorus]` lines are left alone. Ctrl+Z takes back one press. **Back to my original** puts back exactly what you had before the first press, until you press Make lines, Make slides, Update or Undo my typing. It follows the singer's splits most of the time, but not always (non-English words especially), so a quick read-through is worth it. Marking a song that's already timed changes the syllables of the words it marks, and those words lose their syllable timing, the same as typing the marks yourself.
- **`well--known`** (two hyphens) keeps a real hyphen: "well-known". A hyphen at the start or end of a word, or on its own, stays as you typed it.
- **`High:`** at the start of a line puts that line's words in the part "High". A part name is one word of letters and numbers, up to 15 characters. A tag on a line by itself, such as `Low:`, covers the lines under it until the slide ends. In the middle of a line, `Low:` switches part only when the song already has a part called Low, and **`-:`** means "no part" from there on.
- **`[Chorus]`** on a line by itself names the verse under it (and starts a new verse). Verses without a name are numbered Verse 1, Verse 2…

The slides land back to back as one group named after the song: starting at the song's start (0:00 in a karaoke project), wherever the playhead is. Each starts as long as it takes to read, in the song's look for new slides (see Song settings). Drag each slide to where it's sung, or stretch it to fit.

**Changing the lyrics.** The words stay in **Song settings → Lyrics**, with the same marks. Change them there and press **Update** (or Ctrl+Enter). The song's slides are rebuilt to match, and one Undo puts everything back. Words you didn't change keep their timing, so fixing a typo or adding syllable marks doesn't lose any.

- Clicking a lyric slide highlights its verse in the box and scrolls to it. The slide editor says which slide of the song it is; **Edit the lyrics** jumps to that verse in Song settings. Word timing stays in the slide editor.
- A new **blank line** splits a verse. The new slide shares the time of the one it came from, in the same group, with the song's look for new slides. **Join with next**, above each verse's words, removes the blank line after that verse; the joined slide covers the time of both.
- Deleting a verse's words removes its slides. If they have word timing, it asks first; Cancel keeps everything, including your typing.
- Until you press Update, a note says **Not applied yet**, and **Undo my typing** puts the box back. Typing you haven't applied isn't saved: it's gone after a reload. Each song keeps its own unapplied typing while you switch between songs.
- A verse whose slide you removed stays in the lyrics and shows **(not on the timeline)**. Update doesn't bring it back.
- **The lyrics box decides which lines exist.** Each line (each verse, in Slides view) has exactly one block on the timeline. If Update finds more than one block for the same line, it keeps one and removes the rest. It keeps a shown block over a hidden one, then one with word timing, then the earliest. It asks first if a block it removes has word timing. Old hidden "takes" made by duplicating a lyrics group go too. A line you hid on its own with the eye stays.
- **Duplicate on a lyrics group** (Rolling lines) adds the group's lines to the lyrics box again, right after the originals, with new blocks right after the old ones, in the same group and with no word timing yet. One Undo takes back both. If the new blocks overlap later lines, use **Line up rows below**. In Slides view, type the verse again in the box and press Update instead.
- Duplicate isn't offered on a single lyric line: type the line again in the lyrics box.
- Lyric lines and other texts can't share a group. **Group selected** refuses a mix of both, and Update moves any other text out of the song's lyric groups (the message says how many).
- The box, Update, Set part and Join are off while you're recording.
- Projects made before this open with their lyrics already in Song settings, built from their slides. Nothing on screen or in the timing changes.

**Parts.** Under the Lyrics box in Song settings, each word is a chip, grouped by slide, with dots between its syllables and a stripe in its part's color. Click words to pick them (Shift+click picks a run, and **Line** picks a whole line). Then choose a part and press **Set part**. **New part…** asks for a name. Each part gets two colors: one for its words and one for its highlight. You can change both in **Song settings**. A new part never starts with the same word color as **Highlight for words with no part**. Picking words waits until you've pressed Update. Each of these is one step for Undo. **Remove unused parts** (under the part colors) takes off every part no word uses, in any column, on the timeline or parked; it never happens by itself. Typing a removed name again (as a `High:` tag, or with **New part…**) brings the part back with its colors, label look and per-column colors.

**Timing the words.** Open a slide and find **Word timing** in its editor. Each syllable gets its own time, so `Glo-ri-a` is three presses.

- **Record this slide** plays from a few seconds before the slide. **Record the whole song** plays from the start of the song and moves from slide to slide by itself.
- Hold **Space** while each syllable is sung, and let go when it ends. A quick tap counts as at least 0.15 s. The bar above the timeline shows the line, with the next syllable in bold.
- **Backspace** takes back the last syllable and jumps back a moment. **Esc** (or the Stop button) stops and keeps what you've recorded.
- **R** and **T** (karaoke page): with one lyric line selected, **R** records it, like Record this line. While a line is recording, **R** starts it over and puts back its old timing. **T** pulls the next row up and starts recording it. While a single line is recording, **T** keeps what you've recorded and moves on. Both play from a few seconds before the line. They do nothing while you're typing in a box.
- Recording over a slide replaces its old timing as soon as you press its first syllable. One Undo puts back the whole recording.
- **Speed** lets you record at 0.75× or 0.5×. Slower speeds sound lower, but the times still land right at full speed.
- When one lyric slide is selected on the timeline, the bar under the timeline also has **Speed** and **Record this line** (or **Record this slide**), so you can re-time it without opening its settings. Speed there is the same setting as in the slide's settings.
- You hear whatever tracks are switched on. If the vocal track's sound is off, a note says so; turn it on in **Tracks** to hear the words.
- After recording, each slide fits itself around its words: it starts 1 s before the first and ends 0.5 s after the last. Its reading time and links are turned off so it keeps that window.

To fix mistakes:

- **On the timeline**, the selected slide's syllables show as small blocks under its row. Drag a block to move it, or drag either end to change it. Click a block, then use the arrow keys: 0.05 s, with Alt 0.01 s, with Shift 0.25 s. Esc lets go of it. A syllable never moves past its neighbours.
- **In the word list**, type a start time (like `1:02.35`) or a length. Empty the start to clear that syllable's timing. Click a syllable to jump the playhead to it.
- **Fit the slide to its words** shows up when words fall outside the slide's time on screen.
- Dragging a slide's left end keeps its words where they are in the song; words that end up outside the slide show the Fit button.

**Copying to repeats.** When other slides of the song have the same words (capitals and punctuation don't count), the slide offers **Copy this timing to them**. You can also pick one slide in **Copy timing to**. If the other slide's first syllable is already timed, the copy lines up on it. Otherwise it lands at the same place in that slide, and you drag the slide to line it up. Each copy is one Undo step.

**Line labels.** Tick **Show line labels** (under the Lyrics box in Song settings) to number every line: Line 1, Line 2… straight through the song. Verse breaks and `[Chorus]` labels don't restart the count. The numbers show in the Lyrics box (in a narrow strip on the left, following what you type even before Update), on the word chips, on the timeline blocks, in the recording bar and beside each line in the preview. In a song with columns, each column counts from Line 1 and the label names the column, like "Women · Line 4". While labels are on, the line being sung lights up in the Lyrics box and scrolls into view as you play, scrub or record. Labels are only there while you work: they're never in the exported video. The setting is remembered in this browser only. It isn't saved with the project or the music folder, and it isn't an Undo step.

Dragging a slide or its group moves its words with it. **Fill**, **Reset** and stretching a group re-arrange its slides, so the words move with them too; Undo puts them back. Moving a song in Order of music doesn't move its slides.

**Song settings.** In karaoke, the **Song settings** section (above Your text on screen) holds everything that's for a whole song. Pick the song at the top. Opening a lyric slide switches it to that slide's song. Each change is one step for Undo.

**Song settings sections.** Song settings is split into nine sections: **Lyrics**, **Parts for words**, **Highlight**, **Pulse on the beat**, **Syllable shapes**, **Part colors**, **Countdown after a break**, **Rolling lines** (only for Rolling lines or Columns) and **Look for new lyric slides** (Look for the lines in Rolling lines). The song picker stays above them. Fold any section with its arrow to get it out of the way. The folds are remembered in this browser, for every song, and everything starts unfolded. **Edit the lyrics** opens Song settings and the Lyrics section for you. A folded Lyrics section shows which view and column you're on, so you can still tell which column the settings below are for; a folded Highlight, Pulse on the beat or Countdown section shows its current choice.

**Float timeline** (karaoke page). The preview's top bar has a **Float timeline** button between Shape and Float. It floats the timeline, the same as the timeline's own Float button. Once the timeline is floating, the button reads **Show timeline** and brings it to the front and back inside the window. It never puts it back in the page: use the timeline's own **Put back** or **Reset layout** for that. The button moves with the preview, whether the preview is in the page or floating.

**Highlighting while it's sung.** Once a slide has word timing, its words light up as they're sung, in the preview and in the video. These settings are in the **Highlight**, **Pulse on the beat**, **Syllable shapes**, **Part colors** and **Countdown after a break** sections of Song settings.

- **Highlight**: **Syllable by syllable** fills each syllable with color from left to right while it's held. **Whole word** lights each syllable all at once as it's sung, and the syllables build up until the word's last syllable ends, when the whole word goes back to the normal color (or stays lit to the end of the line with Keep sung words lit). A word timed with one press lights all at once. Older projects that used Color sweep open as Syllable by syllable.
- **Keep sung words lit until the line ends** keeps what's been sung in the highlight color until the line is finished. With it off, a word goes back to the normal text color once it's sung.
- **Pulse on the beat** makes each syllable grow while it's sung and settle back when it ends, for exactly as long as it was held when you recorded the timing. It works with both highlight styles and with Keep sung words lit. **Pulse size**, **Smoothness** and **Grow from** (the line, or the middle) apply to the whole project: every song and every column. **Preview the shortest** plays the quickest syllable with 1.5 s before and 1 s after, looping (**Loop**) with the song's sound (**Sound**), so you can tune the sliders against the fastest beat. A syllable shorter than the Smoothness time doesn't reach full size. Syllables without timing don't pulse.
- **Syllable shapes** let a word follow the melody: each syllable can sit a whole number of levels above or below its line. Select a syllable in a line's word list (or on the timeline), then press **Up**, **Down** or **Flat** under Word timing, or use the ↑/↓ keys. The **Shape** column in the word list shows each syllable's level. **Shape level height**, under Syllable shapes, sets how far one level moves a syllable, as a share of the text size. It's set per song and per column, and Apply/Copy settings carry it. Shapes show in the preview and the video, in Slides and Rolling lines, and the highlight, Keep sung words lit and Pulse on the beat all happen at the shaped spot. Lines don't get extra space, and a shaped syllable can reach past a Behind the text box. Shapes stay through Update unless you change that word's syllable marks (Glo-ri-a → Glor-i-a); the Update message then lists the words whose shapes were cleared. Turn on **Shape in preview** to work in the preview itself: press a syllable to pick it and drag up or down to move it (it snaps to whole levels, and one drag is one Undo step); Shift+click another word on the same line to pick the whole phrase between them. Shape in preview and Record moves turn each other off. **Quick shape** buttons (**Rising**, **Falling**, **Arch**, **Dip**) shape the picked word or phrase in one click, ready to fine-tune with Up and Down. **Copy shape to…** lists every other place in the song with the same words, or with the same number of words and syllables, with its line label and time; only the places you tick get the shape. **Shape shows**, under Syllable shapes, sets when a line's shape appears: **Always** (the default), **When the line comes up** (the line shows flat, and its syllables glide into their shape as the line before it finishes, or the **Lead-in** before it's sung after a break or on the first line), or **As each syllable is sung** (each syllable glides into place, landing just as it starts). **Glide** sets how long the move takes, and **Flatten after singing** glides the line back to flat once its last syllable ends. A line with no word timing glides in when its block starts. These are set per song and per column. The **Shape** button in the preview's header (next to Float) and the **S** key turn shape editing on and off from anywhere on the karaoke page; while it's on, the preview shows every line fully shaped so you can see and drag it, but the video still shows the glide. Files saved with this version lose the Shape shows choices if opened in an older version.
- A word in a part shows in its part's **Words** color and lights in its part's **Highlight** color. Words with no part use the look's color and **Highlight for words with no part** (yellow to start with). Change the part colors there too.
- Older projects keep each part's color for its words, and its highlight starts as the singing color (white if that's the same color).
- **Show part names on screen** prints "High: " before each run of words in that part. It's off to start with.
- **Label look**, beside each part, styles that part's name label on its own: font, Bold, Italic, size, color and Behind the text. Every setting follows the lyrics until you change it, and **Back to the lyric look** undoes them all. Size is a share of the lyric size (30–150%), and a smaller or bigger label sits on the same line as the words. The label never lights up while its words are sung. Slides without word timing yet show their labels in the lyric look.
- When two parts sing at the same time on one line, they show on their own rows, one above the other.
- Lines that haven't been reached yet are dimmed. On a slide's last line, the next slide's first line shows dimmed underneath. Room for it is always kept, so the text size doesn't jump.
- **Countdown after a break** shows **Dots** (one goes out each second) or a **Bar** that shrinks to nothing, or **Off**. It shows after a break of at least **5 s** to start with, and counts down for **3 s**. It also shows before the first words if the song starts with at least that much music.

Slides without word timing look as they did before.

**Rolling lines.** At the top of Song settings, **Show the lyrics as** picks **Slides** or **Rolling lines** for each song. In Rolling lines, every line of the lyrics is its own block on the timeline, in a group named "<song> lines", and clicking one jumps to its verse in Lyrics. On screen, one box shows the current line with a few lines above and below it, all at one fixed size.

- **Look for the lines** (in Song settings) sets the font, size, color and Behind the text for every line. The size is exact; lines never shrink. **Line up** is Centered or Left. **Fit lines to the box** sets Size to the largest size at which every line fits on one row across the box. It looks only at width. Click it again after you resize the box; it doesn't follow on its own. If a line still wraps at the smallest size (24 px), it says which line, so you can split it in the lyrics. It's one Undo step, and it's greyed out until the song has lines.
- **Lines above the current one** (0–4) and **Lines below** (0–6) set how many lines show. A line where two parts sing at once stacks on its own rows, as on slides, and still counts as one line.
- Lines that are sung at the same time are all current, lit together, and count as one line for Lines above and below. The box follows the one that started first. A line stops counting once all its words are sung and the next line has started.
- When two lines' words overlap (High and Low singing together), each line's block covers all of its own words, so the two blocks overlap on the timeline. Slides still meet in the middle. Lines made before this change keep their old timing until you press **Fit the slide to its words** on each of the two lines.
- **Move on**: **Current line stays put** keeps the current line in one place and moves the others past it. **Page by page** keeps a whole screen still while the highlight moves down, then changes to the next screen. Known limit: in Page by page, an overlapping current line that belongs to the next page shows under the page and can run past the box.
- **Motion**: **Smooth scroll** slides to the next place over about 0.4 s. **Instant jump** changes at once.
- **Verse starts**: **Show a label** puts "Verse 2" (or the name typed as `[Chorus]`) above the verse's first line. **Start a fresh screen** never mixes two verses on screen. **Nothing** runs the lines straight on.
- The highlight, part colors and countdown settings work the same for slides and lines.
- Word timing is shared: a song timed as slides is already timed as lines, and the other way round. Each view keeps its own blocks on the timeline, so switching back puts every slide (or line) where you left it. A hidden duplicate slide keeps its own timing. A switch is one Undo step.
- Lyrics edits (Update, Set part, Join) rebuild the lines and keep their timing.
- To move or resize the box, select a line on the timeline and drag the box in the preview, or type **Left / Top / Width / Height** in Song settings.
- The video shows whichever view is on when you export. To get both looks, export, switch, and export again.
- **Step aside for song and talk titles** doesn't apply to rolling lines.

**Columns.** **Show the lyrics as** has a third choice, **Columns**: rolling panels side by side, for example one for the men and one for the women. Each group of singers follows only its own column for the whole song. A song starts with two columns and can have as many as you like.

- The Lyrics box gets a tab for each column (**Column 1**, **Column 2**, …, with the heading after it when there is one). Each column's lines are their own group on the timeline ("<song> lines", then "<song> lines · Column 2", or the heading).
- **Add column** adds one on the right, **Remove this column** removes the picked one (it asks first if its lines have word timing, and Undo brings it back), and **Spread evenly** lays every column's box side by side across the space they use now. Adding or removing a column spreads them for you. Each is one Undo step.
- Each column has its own **Heading** (optional, up to 40 characters, such as "Men" or "Women"), drawn at the top of its box with the lines rolling underneath. Each column also has its own box (drag it in the preview, or type **Left / Top / Width / Height** with its tab picked) and its own text **Size**.
- **Each column has every setting of its own:** Rolling lines, Look for the lines, Highlight, Syllable shapes, Countdown after a break, and the part colors and label looks. Pick the column's tab to change them; a note under the tabs says which column the settings are for. The list of parts is shared by every column. **Fit lines to the box** works per column too: it fits only the picked tab's lines (including lines shared with `=`), against that column's normal box.
- **Apply settings to other columns…** copies the picked column's settings to the columns you tick (or **All columns**). **Copy settings from…** copies another column's settings into the picked one. The box and heading are never copied. Each copy is one Undo step.
- A new column starts with the default settings. Its part colors follow Column 1 until you change them in that column. Projects saved before columns had their own settings keep their look.
- **Two ways to enter the lyrics.** Under Show the lyrics as, **Lyrics** picks **One box per column** or **One text with @ names**. Switching keeps every line and its timing, along with each column's box, heading and settings. Separate boxes become one text in singing order, using the timing. Switching is one Undo step. Press Update (or Undo my typing) first if you have typing that isn't applied.
- **One box per column.** Paste each column's lyrics in its tab and press **Make lines**. New lines start at the song's start, one after another, ready to drag into place. The timeline always grows to show every slide, so a long column never runs off the right edge. In Column 2 and up, start a line with `=` to share it with the same line in Column 1, for example `= Glo-ri-a in ex-cel-sis`. Case, punctuation and syllable marks don't matter, and lines are matched in order, so a repeated chorus links to each copy in turn. A shared line has no block of its own: it shows in both columns and is lit by Column 1's block. A `=` line with no match in Column 1 keeps its own block, and Song settings says how many there are.
- **One text with @ names.** Type the whole song once, in singing order, and tag the lines:

  ```
  [Verse 1]
  Come, all ye faithful
  @Men
  Joyful and triumphant
  O come ye to Beth-le-hem
  @Women
  Come and behold him
  @Men Born the King of an-gels
  @Men @Women
  O come let us a-dore him
  @All
  Christ the Lord
  ```

  - A line with only `@Men` sends every line after it to the Men column, until the next such line. It carries across blank lines and `[Labels]`.
  - `@Men @Women` sends the lines after it to both columns. They're timed once and lit in both.
  - `@All` sends the lines after it to every column.
  - `@Men` at the start of a line with words sends only that line. The line after it goes back to the column before.
  - Lines before the first `@` line go to every column.
  - A new `@` name adds a column on the right, and a name you no longer use removes its column. Columns already there never change order. The heading starts as the name, with `_` shown as a space (`@Young_Women` → "Young Women"); you can change it like any heading.
  - Edit the text and press **Update**. Every column is rebuilt, and lines whose words didn't change keep their timing, even when you move them to another column.
- On the timeline, a shared block's label starts with **Both ·** (two columns) or **Shared ·** (three or more).
- Time each column just like Rolling lines. **Record the whole song** with a line selected records only that column's own lines.
- With a line selected, **Show the other columns** (in the bar under the timeline) shows each other column's blocks as a faint strip under the line, labelled with its heading and lined up in time, so you can match them. The strips can't be clicked or dragged, and they aren't saved.
- **Rests.** When a column's singing stops for at least the song's **Break of at least** value (or hasn't started yet while another column is singing), a rest row goes in: three gently pulsing dots in the highlight color, in the current spot. Over the last 3 s before the next line starts, that line glides up into the current spot.
- **Showing and hiding a column.** Each column has three choices in Song settings, under its heading. **Shows up**: *From the start of the song* (as before), or *When its first line comes in*, which fades it in just before its first line glides up. **After its last line**: *Stays on screen* until the song's last line ends, or *Fades out* after its own last line. **During long breaks**: *Shows the rest dots*, or *Fades out and back in*. With fading on, a break of at least **Hide after a break of at least** (6–60 s, 8 to start) hides the column a second after its words stop; shorter breaks still show the rest dots. The whole column fades as one piece (heading, lines, dots and box) over 0.75 s, and it is fully back by the time its next line starts to glide in. A hidden column's box can still be dragged or resized while one of its lines is selected.
- **Column moves.** Any column can move and resize smoothly during the song, for example Columns 1 and 2 shrinking aside while Column 3 sings. A move has a start time, a glide (1 s to start; 0.2–10 s) and the box it glides to. Before a column's first move it sits in its normal box. During a move it glides there, and afterwards it stays there until its next move. The words scale with the box: the whole column (heading, lines, labels and rest dots) is drawn smaller or larger, never re-wrapped. Moves show in the exported video exactly as in the preview.
  - **Record moves** (in Song settings under the box fields, and in the bar under the timeline when a column's line is selected) switches what dragging a column's box in the preview does. Off: it changes the normal box, as before. While a move has already taken effect at the playhead, a drag does nothing and says so; turn on Record moves, or move the playhead before that move to change the normal box. On (the box handles turn orange): put the playhead where the move should start and drag the box. That adds a move there, or changes the move the playhead is inside. The playhead then jumps to the end of the glide so the box stays where you dropped it. Record moves isn't saved and isn't an Undo step.
  - Each move shows as a diamond with a faint band (its glide) on the column's group bar on the timeline. Drag it to change when it starts (it snaps to other moves in the song and to the playhead; hold Shift to stop snapping). Click it to jump the playhead there and pick it in the list. A column whose lines aren't in a timeline group shows no markers; its moves are still in the list.
  - Song settings lists the picked column's moves: **Starts**, **Glide**, **Left / Top / Width / Height**, **Go to** and **Remove**. The box fields above the list are then the column's normal box.
  - Each change (add, drag, typed value, Remove) is one Undo step. Columns may overlap while moving; nothing stops them.
  - Moves belong to their column. **Spread evenly** only rearranges the normal boxes, **Apply / Copy settings** never copies moves, removing a column removes its moves, renaming or reordering `@` names keeps each column's moves, and turning Columns off keeps them unused until you turn Columns back on.
- Turning Columns off, or switching to Slides, keeps every column and its timing. Switching back brings them back, and Column 1's box goes back to where it was before. A song entered as one text with @ names comes back that way. Each switch is one Undo step.
- Songs that don't use columns look and behave exactly as before. Projects saved with the old Two columns open as two columns.

Known limits: in separate boxes, `=` only links to Column 1; with many columns each one gets narrow, so lower each column's Size; a line shared by two columns other than Column 1 becomes two timed copies after switching to separate boxes; no rest after a column's last line (set **After its last line** to **Fades out** to hide it instead); in Page by page, a rest counts as a line; Copy timing doesn't cross columns; the rest timings (3 s glide, dot speed) are fixed for now.

**Lyrics box colors.** While you type, the Lyrics box shows how the app reads your text. You don't need to press anything.

- Words with a part (after `High:`) get a light tint and an underline in the part's color. A new part name already shows the color it will get.
- In a song with columns, each line has a colored stripe on its left and a light tint in its column's color. A line shared by two or more columns has a striped bar in two colors. Lines that go to every column have a grey stripe. A brand-new `@` name already shows the color its column will get.
- Instructions such as `@Men`, `High:`, `[Chorus]` and `=` sit on a soft grey pill, so they stand apart from the sung words.
- A blank line shows a faint dashed line.
- With a line selected on the timeline, its verse is highlighted, as before.
**Look for new lyric slides.** Also in Song settings, each song has a font, Bold and Italic, size, text color and **Behind the text** for its new slides. A song starts with Montserrat Bold, 72 px, white, with a solid black outline. Slides made with Make slides, and slides split off by a blank line, start with this look. Changing it doesn't touch slides you've already made. **Use on every slide in this song** gives all of the song's slides this look, including ones you changed by hand. It asks first, and one Undo puts them all back.

**Two versions.** In karaoke, **Export** has a **Versions** choice: **Both, as two files**, **With vocals** or **Music only**. Both is the default, and each project remembers your choice. Both files have the same picture. In the music-only one, every track marked Vocal is silent and every track marked Instrumental plays, whatever their Sound ticks say. The files end in `-with-vocals` and `-music-only`. Both are built in one pass, so it takes about as long as one. Export shows when you last exported and which versions you made. If no track is marked Vocal, the choice is greyed out and you get one file, as before. Clips over the music keep their own sound in both versions.

**Show package for ShowRunner.** The fourth **Versions** choice, **Show package for ShowRunner**, makes one `.showsong` file for the ShowRunner app.

1. Give the project a name. The package uses it as the song's title, so an unnamed project can't be exported this way.
2. In **Export → Versions**, choose **Show package for ShowRunner**. The four formats grey out, because the package has its own.
3. Under **Show package sound files**, choose **M4A, smaller** or **WAV, full quality**. If this browser can't make M4A, that choice is greyed out and says "M4A isn't available in this browser. Use WAV."
4. Under **Starts on in ShowRunner**, tick the sounds that should play when the song loads (see below).
5. Pick the video size and press **Export the mix**.
6. Copy the `.showsong` file to both show laptops and open it in ShowRunner. Don't unzip it.

What's inside: `video.mp4` (the lyrics video with no sound), `showsong.json` (the title, length and file list), and one sound file for each kind of sound in the project, so ShowRunner can turn each one on and off and set its volume:

- `instrumental.m4a` (or `.wav`): every audio file tagged **Instrumental**, on its own.
- `vocal.m4a`: every audio file tagged **Vocal**, on its own.
- `other.m4a`: every audio file with no tag, including spoken audio clips. It's labelled with the file's name when it all comes from one file, otherwise "Other sound".
- `video-sound.m4a`: the sound of every video clip, together, whatever its tag and whichever lane it's in.

A kind with nothing in it is left out. Every file starts at the start of the project and runs the same length, so they play together. Played all at once, they sound like the full mix, except that **Music under spoken clips** no longer dips the music, because each file is made on its own.

- **Starts on.** Each sound file has a tick box. A sound is ticked when anything in it is playing in the project, and unticked when all of it is muted. Muted sounds still go in the package; they just start off, ready to turn up. Changing a tick is remembered for this project. Set it back to match the mute buttons and it follows them again.
- **Format 2.** The package is `showsong` format 2. ShowRunner and the cue builder need their update to open it; an older ShowRunner says to update it.
- If nothing in the project has sound yet, **Export the mix** is greyed out and the panel says so.
- **Length warning.** After building, the app checks that every file is the same length as the video. If one is clearly off, it says which and by how much, and you can **Save anyway** or **Cancel**. Try exporting again, or choose WAV.
- **Speed and key** carry into the package. At 90% and key −3, the file is named like `Song-2026-12-14 (90%, -3 key).showsong`, and the title inside is `My Song (90%, -3 key)`.
- **M4A timing.** M4A adds a few hundredths of a second of silence at the start. The app measures it once and leaves that much out of the start of each M4A file, so the sound lines up exactly with the video. The very start of the song (about 0.02–0.05 s, almost always silent) is left out.
- Needs Chrome or Edge, because the video must be an MP4.

**Project speed.** In karaoke, **Export** has **Speed and key of the song**. The speed goes from 75% to 125% in steps of 5% (100% is normal). Each project remembers its speed, and changing it is one Undo step.

- **Keep the pitch** (the default) only changes the tempo, so the song is slower or faster but in the same key. **Let the pitch change with it** works like a tape: slower is lower, faster is higher. At 100% the pitch choice is greyed out.
- The preview always plays at the project speed. When it isn't 100%, a label such as *Project speed 90% · keep pitch* shows next to the clock and in the floating preview's controls. Click it to jump to the setting. Changing the speed while the song plays carries on from the same spot.
- The **1.25×**, **1.5×** and **2×** preview buttons still work for checking quickly. They play on top of the project speed (the label then adds *· preview 1.5×*) and never change the export.
- Every export (MP3, WAV, WebM audio, video, and both versions) comes out at the project speed. At 90%, a 3:00 song makes a 3:20 file. Lyrics, highlights, pulses, shapes, animations, column moves, pictures and video clips all stay in time with the song. Video clips play slower or faster with it; a motion background keeps its own **Motion speed**.
- The file always runs to the end of the project (see Project length), so at 90% a project that ends at 3:20 makes a 3:42 file. **Exactly the length to cover** is on the hymn page only.
- The file name gets the speed when it isn't 100%, for example `Song-2026-11-03 (90%)` or `Song-2026-11-03 (90%)-music-only`. The name box and a remembered name stay as they are.
- Recording lyric timing or beats ignores the project speed: it plays at normal speed (or the recorder's own 0.75× / 0.5×), and the recording bar says so. Timing is always saved at normal speed, so changing the project speed never moves your timing.
- **Key** moves the whole song up or down in half steps, from 6 lower to 6 higher, without changing its speed. For example, 3 lower turns a high F into a D. Both tracks and both exported versions change together, and the preview plays in the new key straight away, so you can find it by ear. It works with any speed; with **Let the pitch change with it**, the key adds to the pitch change. Recording word timing and beats plays in the new key. The label shows it, for example *Key −3*, and the file name gets it, for example `Song-2026-11-11 (90%, -3 key)`. Small changes (2–3) sound the most natural; voices start to sound odd beyond about 4. Changing it is one Undo step. The Tracks window and Trim play the original file.
- The hymn side has no project speed or key.

### Scripture collection

**Scripture collection** keeps the references you'd like to use again. Type or paste one or more, such as `Alma 32:21-23, John 3:16`, and press **Add to collection**. A reference that's already there is refused. One that only overlaps another, such as Alma 32:21 next to Alma 32:21–23, is fine. After adding, the app suggests tags from your own tags on nearby verses and from words in the verse text. Click a suggestion to keep it, or **No thanks**.

Click a reference to read its verses, add or remove tags, and see **Used in**: each video it was in, when, and how long ago. A use of a longer passage counts for every verse in it. **Tag** at the top shows only the references with that tag.

**Random pick** chooses one for you, from the tag you picked if there is one. It picks never-used references first, then the ones used longest ago, and never one that overlaps a scripture already in this video. **Put on the timeline** places the open reference at the playhead, and asks first if it overlaps a scripture already there.

A use is recorded when you export with **Mark these recordings and scriptures as used on** ticked, for every scripture showing in the video. **Remove from collection** asks first. Where a removed reference was used is kept, so adding it back brings its history with it. The collection is saved in your music folder's data file, like your playlists. Undo doesn't cover changes to the collection.

### Filling a stretch with scriptures

Press **Choose a stretch** in the Scripture collection, then click a gap between texts on the timeline, or drag across the stretch you want. **Esc** cancels. Choose how the passages show (**One verse at a time** to start with), then tick references. Each shows how long it takes to read. Ones that no longer fit are greyed out, and a warning shows when one overlaps a scripture in the video or another tick. **Random fill** ticks more for you by the same rules as Random pick.

**Place** spaces them evenly: the first starts where the stretch starts, the last ends where it ends, with equal gaps of at least 2 seconds. A single passage is centred. They become ordinary scripture blocks, and one **Undo** takes them all away. If the stretch you dragged across already has texts, **Space evenly** spreads them out the same way, keeping their order and length. Locked texts, texts tied to a song or talk, and texts that follow the one before can't be moved, so it tells you and leaves everything as it was.

### Pictures and video clips

**Video clips.** A video in the library has a **Video** tag, and its second button reads **Clip**. Press **Clip** and it goes into **Spoken clips over the music**, and Trim opens so you can pick the part you want. The clip plays in a window in the lower right of the screen, over your background, and the music steps aside while it talks, just like a spoken clip. Its row has **Show the picture** (untick it to hear the talk with no picture) and a **Picture** button that opens its settings. Talks you added as spoken clips before this change stay sound-only until you tick **Show the picture**.

**Picture only.** In a clip's picture settings, untick **Play its sound** to show the picture with no sound. The music doesn't dip under a clip that has no sound. Selecting a clip on the timeline and pressing **Mute** (or **M**) does the same, and works for talks and songs too. A video with no sound track at all shows a **No sound** tag and is always picture only; its **Add** button (for the music lane) is off.

**Pictures.** A picture in the library (.jpg, .png, .webp) has one **Add** button. It puts the picture on the timeline at the playhead for 8 seconds, filling the screen with a slow zoom. If a picture is already showing there, the new one starts as that one fades out, so pressing **Add** on several pictures in a row makes them crossfade one into the next. Pictures sit on their own rows on the timeline, under the spoken clips: drag a block to move it, or drag its right edge to change how long it shows.

**The picture settings.** Click a picture or clip in **Pictures and video on screen** (or on the timeline) to open its settings:

- **Where**: **Full screen**, the four corners, or **Center**. **Left**, **Top**, **Width** and **Height** set the box exactly, in % of the screen. **Match the picture's shape** makes the box the same shape as the picture, keeping its width and center.
- **Crop**: press **Crop…** and the preview shows the whole picture with a box over it. Drag the box, or its edges and corners, to choose the part to show, then press **Done cropping** or **Esc**. The cropped part fills the clip's box. **Reset crop** shows the whole picture again. **Match the picture's shape** uses the cropped shape.
- **Fit**: **Fill the box** crops the edges so there are no bars; **Show the whole picture** fits all of it inside the box.
- **Rounded corners** and **Soft shadow**: on for the window positions, off for **Full screen**. Tick them to change that.
- **Background color**: press **Pick the background color**, then click the wall or green screen behind the person in the preview. That color becomes see-through, and whatever is underneath shows through. **How much to remove** tunes it: raise it until the background is gone, lower it if parts of the person disappear. **Turn off** brings the original back. It works best on an even, single-color background that is unlike the person's clothes and skin. The soft shadow is off while it's on.
- **Background blur** (video clips only): press **Turn on** and the person stays sharp while the room behind them is blurred, like Zoom's "blur my background". **How much blur** sets the strength. Everyone in the frame stays sharp; with nobody in the frame, the whole picture is blurred. The first time, it downloads about 14 MB from the internet; after that the browser keeps it. A clip uses either blur or a removed background color, not both: turning one on turns the other off. Crop still applies. Edges around hair, hands and fast movement aren't always perfect. It works on both pages: spoken clips, and song tracks on the karaoke page.
- **Fade in** and **Fade out**, in seconds.
- For pictures: **Starts at**, **Shows for**, **Motion** (None, Slow zoom in, Slow zoom out, Drift left, Drift right, Drift up, Zoom and drift, Slight turn) and **Strength** (**Subtle** or **Medium**). The motion runs over the picture's whole time on screen, fades included, and the picture is always made just big enough that its edges never show.

**Moving boxes in the preview.** Select a picture or clip, then drag inside its box in the preview to move it, or drag an edge or corner to resize it, the same as text. It snaps to the center and the text place lines; hold **Shift** to place it freely.

**What's on top.** Titles and your own text are always on top of pictures. Among pictures, the one that starts later is on top. Several pictures can show at once, and their boxes can overlap.

**Exporting.** With video clips or moving pictures, the video is built at 30 frames a second, so it takes longer: 10 minutes or more for a full mix. Videos with a removed background color take a little longer to export, and videos with background blur take longer still. You can switch to another tab or program while an export builds; it keeps going at full speed. The tab title shows the percent done, then "✓ Export done" (or "✕ Export stopped"). If Chrome's Memory Saver is on, add the site under Settings → Performance → "Always keep these sites active" so Chrome never unloads the tab mid-export.

**Stopping an export.** Every export (audio, video or show package) has a **Stop** button next to **Export the mix** while it runs. Stop ends it within about a second, saves nothing and says "Export stopped. Nothing was saved."; you can export again right away. If an export makes no progress for a minute, the message changes to "The export seems stuck at: …" with the last step, and the tab title shows "⚠ Export stuck". Press **Stop**, then try again. Both clear by themselves if the export starts moving again. A question the export asks you (such as "The files are different lengths") or an open save window never counts as stuck.

**Video formats.** Any MP4 or MOV works, including the "streaming" MP4s that screen recorders, capture apps and some download sites make. WebM works too (VP8, VP9 and AV1). If a video's picture can't be shown, its clip on the timeline gets a red ⚠ (hover it for the reason), the preview shows a dark box with the reason, and an export stops with the reason instead of leaving it out.

**Large videos.** A clip's sound is read from the whole file the first time you use it, so a smaller download (720p or 360p) is quicker and uses less memory than 1080p. The picture is read a little at a time. If a video or picture can't be read, its row says why too.

### Animations (karaoke)

The **Animations** section (karaoke only) has ten small moving cues you can put anywhere on screen and time to the music by holding Space, the same way you time words. They have no sound.

| Animation | Between beats | On a beat |
|---|---|---|
| Clap | Two hands apart | The hands meet, with little burst lines |
| Stomp | A shoe lifted over the floor | The shoe comes down, with impact lines |
| Snap | Thumb and finger together | The finger snaps down, with a spark |
| Pat knees | Two hands over two knees | The hands press onto the knees |
| Bouncing ball | Arcs from one beat to the next | Lands, squashed, while you hold Space |
| Pulsing dot | A small dot | The dot grows, with a ring spreading out |
| Count-in 1 2 3 4 | A dim number | The next number lights up: 1, 2, 3, 4, then 1 again |
| Arrow / cue | Faint arrow or words | Lights up and grows. **Style** picks Up, Down, Your turn or Echo me |
| Stars | One resting star | Five sparkles burst out |
| Conductor | A faint 4-beat pattern | The dot moves to the next point (down, left, right, up) and glides toward the one after |

- **Adding.** Click an animation in the library at the top of the section. It goes on the timeline at the playhead for 8 seconds, on its own row under the pictures, and appears at the right of the preview. Several can be on screen at once.
- **Placing.** Select it, then drag inside its box in the preview to move it or drag an edge or corner to resize it, like a picture. It snaps to the center and the text place lines; hold **Shift** to place it freely.
- **Color.** Click it in the section's list to open its settings. Pick a swatch or any color with the color box. **Style** (Arrow / cue only), **Starts at** and **Shows for** are there too.
- **Stretching the block.** Drag the block on the timeline to move it, or drag either end to change how long it shows. Dragging the start keeps recorded beats where they are in the song. Beats that end up outside the block are kept but not shown, and the timeline bar says how many.
- **Fade.** Each block fades in over 0.3 s at its start and out over 0.3 s at its end. It stays on screen, resting, between beats.
- **Recording beats.** Select the block on the timeline. The bar under the timeline has **Speed** (1×, 0.75× or 0.5×, shared with word timing) and **Record beats**. Playback starts 2 s before the block. Hold **Space** for each beat; how long you hold is how long the beat lasts. **Backspace** takes back the last beat and jumps back a moment. **Esc** (or **Stop**) ends the run. Recording again replaces the block's beats, and one **Undo** brings the old ones back. **Clear beats** in the settings removes them all.
- **Fixing beats.** With the block selected, its beats show in a strip under its row. Drag a beat to move it, drag its edges to change its length, or click it and use the arrow keys (**Alt** for small steps, **Shift** for big ones). **Delete** removes the selected beat, **Esc** lets go of it. Clicking a beat moves the playhead to it.
- The preview and the exported video look the same. A video with animations is built at 30 frames a second so the beats look smooth.
- Not yet: copying beats from one block to another, and using your own GIFs or video clips as animations.

### Undo and redo

Press **Undo** and **Redo** at the top, or **Ctrl+Z** and **Ctrl+Y** (**⌘Z** and **⌘⇧Z** on a Mac). You can go back up to 50 steps. Undo covers everything in the open playlist: text items, pictures and video clips, animations, songs and talks, mix settings and the tap queue. A whole drag counts as one step. While you are typing in a box, Ctrl+Z undoes your typing as usual. Some things are not undone: copying files into the music folder, Rescan, reconnecting a missing recording, choosing a folder, the motion background and still graphic, and opening another playlist. Undo history starts fresh when you open the app or switch playlists. **Backspace** still undoes the last tap while placing.

### Reading time

Tick **Show for as long as it takes to read** on any text item to make it stay up just long enough to read: at least 4 seconds, plus its fades. Set how fast people read with **Reading speed for on-screen text** in Mix settings. Scriptures and tapped items use reading time automatically. Dragging either end of an item on the timeline switches reading time off for that item.

## Scripture text

The files in `public/scriptures/` hold the verse text. They are built from the public-domain data at https://github.com/bcbooks/scriptures-json by running, from this folder:

    node tools/build-scriptures.mjs

Run it again only to refresh the text. The app loads each volume the first time it's needed, so it needs an internet connection to show scriptures.

The verse text is checked against the Church's published list of changes in the 2013 edition (`tests/scripture-2013.test.mjs`, with the list in `tests/scripture-2013-changes.json`). Official Declarations 1 and 2 aren't included, because they're documents rather than numbered verses.

## Tests

From this folder, with Node 22 or newer:

    node --test "tests/*.test.mjs"
