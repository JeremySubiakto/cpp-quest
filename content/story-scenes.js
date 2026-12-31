// The scenes between the worlds, and what people say after a Run. Loaded when the first of them is needed.
// {name} becomes the name from the profile.
// door comes before everything, start-n when World n opens (start-1 after the first level), after-n when its boss is beaten, the last two at the very end.
// pic: a file in story/scenes. at: what stays in view when the picture is cut. near: story/near has its distances.
export const SCENES = {
  door: {
    pic: 'door', at: '50% 50%', near: true,
    alt: 'Seen from inside Room Six, Pak Mul stands in the open door with a plate of fried bananas and Nayla half behind him with her exercise book.',
    lines: [
      ['mul', "You weren't at the meeting, so we chose you. The same thing happened to me in 2009, and I'd only gone home to fetch more chairs."],
      ['mul', "The city is paying for a computer game, and we have to make it ourselves. You're going to write it, and it has to be ready on the last day of August."],
      ['nayla', "It's about a castle, and I've written the rules. There are fourteen pages, so please wash your hands after the banana."],
    ],
  },
  'start-1': {
    pic: 'start-1', at: '82% 50%', near: true,
    alt: 'The night-watch hut at golden hour with a huge low sun, the first line stands on the screen, the letter from the city hangs on the board, and Bu Tuti, Pak Mul, Nayla and a neighbour look at the screen.',
    lines: [
      ['mul', 'This is Bu Tuti, our treasurer, and that is the letter from the city. It has nine points, and the game has to cover all of them.'],
      ['tuti', "I phoned the district office to ask why it says C++. The sentence was left over from a letter about traffic lights, but now it's signed, so we do it."],
      ['nayla', "The first point is about numbers. In the game it's called Boot Up, because nobody wants to play something called Numeracy."],
      ['mul', 'If we miss a point, we have to give the money back. That would be difficult, because the committee T-shirts are already printed.'],
    ],
  },
  'after-1': {
    pic: 'after-1', at: '72% 50%', near: true,
    alt: 'Evening in the lane, the open donation tin on the table with small piles of notes and coins, Bu Tuti putting a rubber band round one pile, Pak Mul leaning over to see, and the lamps lit behind them.',
    lines: [
      ['tuti', 'The total is correct. I counted the tin twice before you started.'],
      ['mul', 'And the biggest gift, was that somebody from Lane 2?'],
      ['tuti', "The program says how much it was. It doesn't say who, and I won't either."],
      ['nayla', "That was Lane 1, where I live. The next lamps are in Pak Mul's lane."],
    ],
  },
  'start-2': {
    pic: 'start-2', at: '76% 50%', near: true,
    alt: "In the hut by day Nayla paints letters on a long wooden board for the castle, Bu Tuti checks the spelling with her finger, and Pak Mul reads the exercise book at arm's length.",
    lines: [
      ['tuti', 'Point two is reading and writing. The castle needs a sign with its name, a door that checks people, and a way to say hello.'],
      ['nayla', "And a castle doesn't have a committee, it has a guild. Pak Mul is the guild master now."],
      ['mul', "I've read what a guild master does. He gives other people tasks, so I can start straight away."],
      ['tuti', "Please write each part so that we can use it again later. In the factory we didn't cut a new pattern for every shirt."],
    ],
  },
  'after-2': {
    pic: 'after-2', at: '86% 50%', near: true,
    alt: 'Evening in the hut, Nayla ticks off words on a very long list, Pak Mul is bent over the keyboard with one finger, and Raka stands at the edge of the hut in an ironed shirt with a tie and football shorts.',
    lines: [
      ['nayla', "It knew all my words, and it didn't open for the eleven wrong ones. I'll have to look for harder ones."],
      ['mul', 'I typed in my own name and it said no.'],
      ['nayla', "It says no to me too. Try malam, that means night, and it's the same from both ends."],
      ['raka', "I'm Raka, from Room Five, next to you. I heard you all from my window and I thought... sorry. Is there still room on the bench?"],
    ],
  },
  'start-3': {
    pic: 'start-3', at: '60% 50%', near: true,
    alt: 'Next to the hut a plank on two crates is becoming a shop, Tante Mei puts down four big bottles of coloured syrup, Bu Tuti carries a crate of dusty old bottles, and Pak Mul waves to somebody down the lane.',
    lines: [
      ['tuti', "Point three is running a business, and the letter asks for practical experience. We're opening a real shop next to the hut."],
      ['mei', "I'll bring the syrup, in four colours. You only have to wash the old bottles, and Nayla says we call it potions."],
      ['mul', "I've already promised every house a free bottle."],
      ['tuti', "Forty houses, 2,000 rupiah a bottle. That is 80,000, and I'm writing it down under your name."],
    ],
  },
  'after-3': {
    pic: 'after-3', at: '42% 50%', near: true,
    alt: 'The row of coloured bottles in the low sun, Bu Tuti at the tub holding one against the light, and on the right the iron gate with the chain through its bars.',
    lines: [
      ['tuti', 'I could have earned 45,000 rupiah on one kilo of chillies this year. I walked past them every morning.'],
      ['tuti', "These six bottles are for Pak Mul's lane. Take the basket, you have to go round by the main road."],
      ['tuti', "I took my lock off that gate years ago. If it's shut, then it's shut on his side."],
      ['tuti', 'This one still has half a label on it. Put it back in the water, please.'],
    ],
  },
  'start-4': {
    pic: 'start-4', at: '44% 50%', near: true,
    alt: 'The night-watch hut before sunset, Nayla at the screen with her exercise book, Pak Mul on the bench under the letter, and one neighbour from every lane who happens to walk past, Bu Haji Romlah in front with a plate of fried bananas.',
    lines: [
      ['mul', 'Point four is character building. We talked about it for two hours at the meeting, and in the end nobody could say what it is.'],
      ['nayla', 'It means heroes. Every hero gets a name, hp and attack.'],
      ['romlah', "I'm only passing by. The hero from Lane 1 should be a little stronger than the others."],
      ['mul', 'In principle, yes.'],
      ['nayla', 'The computer works out who is stronger. Room Six is writing that now.'],
    ],
  },
  'after-4': {
    pic: 'after-4', at: '58% 50%', near: true,
    alt: 'The wall at the end of the lane with four painted heroes, and the same four people standing in front of it.',
    lines: [
      ['nayla', "You can't all be healers. Somebody has to stand in front, that's in the rules."],
      ['mul', "But the healer may sit down, and I'm sixty-one."],
      ['jali', 'I can stand in front. I stand all day in the workshop anyway.'],
      ['nayla', "Good. I'll write you down before you think about it again."],
    ],
  },
  'start-5': {
    pic: 'start-5', at: '42% 50%', near: true,
    alt: 'The table in the hut in the evening, Bu Tuti puts receipts into piles with her rubber bands, next to her stands a shoe box with a slot for the votes, and Pak Mul and Nayla sit on the bench in their committee T-shirts.',
    lines: [
      ['tuti', 'Point five is appropriate technology. That means you sort things, and then you can find them again. I did it by hand for twenty-nine years.'],
      ['mul', 'And on Friday we vote on the colour of the T-shirts.'],
      ['nayla', "We're wearing them already."],
      ['tuti', 'They were printed in June. But the vote is on the programme, so we will hold it and we will count it.'],
    ],
  },
  'after-5': {
    pic: 'after-5', at: '34% 50%', near: true,
    alt: 'Evening after the vote, the lamps in the lane are lit and stand again in the wet stones, Pak Mul walks past with his hands and his keys behind his back, and the neighbours sit in front of their doors.',
    lines: [
      ['kus', "It's bright in all five lanes now. How is anybody supposed to sleep on the night watch?"],
      ['mul', "So blue has won. The shirts we have aren't blue, and I'll say a few words about that on Independence Day."],
      ['mul', "There's been no lock on my side of that gate since 2014. I'm only waiting for Bu Tuti to say something about it."],
      ['mul', "Mind the step here, it's loose. Have you eaten yet?"],
    ],
  },
  'start-6': {
    pic: 'start-6', at: '86% 50%', near: true,
    alt: "Raka's room with stripes of evening light, ironed shirt and tie above, football shorts below, the laptop on the ironing board, and Nayla on a stool in the open door with her drawing of the castle.",
    lines: [
      ['raka', 'Good evening, my name is Raka and I... sorry. Can I start the sentence again?'],
      ['nayla', 'You can. This is only practice.'],
      ['raka', 'I have an interview, a real one, with a programming test. There are eight questions I... could you practise them with me?'],
      ['nayla', "I'll listen too, but only if there is a castle in the question."],
    ],
  },
  'after-6': {
    pic: 'after-6', at: '26% 50%', near: true,
    alt: "Lane 4 in the early evening, Bang Jali's little car with its coloured lights is loaded with Raka's boxes and his ironing board, the washing line where his shirt always hung is empty, and the window of Room Five is dark.",
    lines: [
      ['raka', 'They said yes. I asked them to say it again, and they... they said it again.'],
      ['raka', "The office is on the other side of the city, so I have to live over there. I'll phone you when I don't understand something."],
      ['nayla', 'The celebration is in ten days. You still have to come, your name is on my list.'],
      ['jali', 'That was the last box. Sorry about the music, it comes on when I start the engine.'],
    ],
  },
  'start-7': {
    pic: 'start-7', at: '46% 50%', near: true,
    alt: 'The hut a few evenings before 17 August, Pak Mul on a stool tying red and white paper flags to a string, Bu Tuti holding a tape measure across the lane, Nayla testing the big buttons between two half-painted plywood towers, a phone lying on the table with its screen lit, and the window of Room Five dark behind them.',
    lines: [
      ['mul', "The seventeenth is Independence Day. We have contests from seven in the morning, and at five o'clock we open the castle. I've already invited everybody."],
      ['nayla', 'The screen asks and the children shout the answer. It has to be quick, because when they have to wait they go and look at something else.'],
      ['tuti', "I've measured the lane, and it is narrow. That is one contest at a time."],
      ['raka', "It's Raka, on the phone. I've got my own desk here, and I... sorry. Can you leave me on the table for a bit? It's very quiet in my new room."],
    ],
  },
  'after-7': {
    pic: 'after-7', at: '50% 50%', near: true,
    alt: 'The cracker race on 17 August, four children and Pak Kus with their hands behind their backs, crackers swinging on strings, Mas Yono the referee in the middle with his arm up, and Bu Tuti with her tape measure.',
    lines: [
      ['tuti', "Every string is 85 centimetres long. I've measured them twice, and there isn't a knot in any of them."],
      ['yono', 'Hands behind your backs, please, and everybody eats their own cracker. That goes for you too, Pak Kus.'],
      ['mul', 'At five we open the castle. Nayla will just say a few words about the rules first.'],
      ['nayla', "It takes eleven minutes. I've timed it."],
    ],
  },
  'start-8': {
    pic: 'start-8', at: '30% 50%', near: true,
    alt: 'A quarter past five on the same day, the screen is on between the plywood towers, the chairs are empty, Nayla sits on the edge of the platform with her exercise book closed, and far down the lane the children run after the little car.',
    lines: [
      ['nayla', 'I needed eleven minutes to explain it, and they played for four. Then they heard the car.'],
      ['jali', "I've parked the car. Sorry about the music, I come past at a quarter past five every day, and today I didn't think."],
      ['mul', "It was a very good opening. At five o'clock every chair was taken."],
      ['tuti', "The T-shirts cost 1,180,000 rupiah more than planned. So for two weekends we'll sell potions and cardboard swords at two housing estates, Lakeside and Oakhill."],
      ['tuti', 'Please write down every sale. The report is point eight, and Mbak Sinta from the district office is coming for it on the thirty-first.'],
    ],
  },
  'after-8': {
    pic: 'after-8', at: '60% 50%', near: true,
    alt: 'Mbak Sinta sits at the screen with both hands on the buttons and her helmet beside her on the bench, and Bu Tuti, Pak Mul and Nayla stand behind her in front of the letter with its ticks.',
    lines: [
      ['sinta', "It says here: 'Was the money used as described?' What I'd like to know is how I get through this door."],
      ['nayla', "You have to be level ten. It's on page three."],
      ['sinta', "I go and see everyone who got this money, and most of them show me the banner from the opening. You're the first ones with something I can switch on."],
      ['sinta', "I have no remarks on the report. There's only one name on the committee list that I don't know yet."],
      ['nayla', "That's Room Six. I copied the name letter by letter, so it's spelled right."],
    ],
    named: "That's Room Six. I copied the name letter by letter: {name}.",
    paper: { from: 3, title: 'Committee', lines: ['Pak Mul', 'Bu Tuti', 'Nayla', '{name}'] },
  },
  'start-9': {
    pic: 'start-9', at: '76% 50%', near: true,
    alt: "The hut in September with the sun almost at the end of the lanes, plates of rice on the platform and nine ticks on the letter, and in front of it Bang Jali's little car with children on the back and its music switched off, a few parked motorbikes in the way.",
    lines: [
      ['mul', "The castle got us the ninth tick as well, so the committee is dissolved. There's nothing you have to do any more. Have some rice."],
      ['nayla', "Bang Jali, you haven't had the music on since the opening."],
      ['jali', 'I thought it was better that way. Sorry.'],
      ['nayla', "It isn't. Now nobody knows when it's a quarter past five."],
      ['dimas', "Go left, Bang Jali! There's a coin on the left!"],
    ],
  },
  'after-9': {
    pic: 'after-9', at: '46% 50%', near: true,
    alt: 'At the iron gate in the evening Nayla holds the loose end of the chain, Pak Mul stands on one side with his keys and Bu Tuti on the other with a wooden ladder rung, and both look at the chain.',
    lines: [
      ['jali', "In the game I can get from Lane 3 to Lane 2. Out here I haven't done that since 2012."],
      ['nayla', "There's no lock on it. There isn't one on the other side either."],
      ['tuti', 'This rung belongs to the ladder you lent us in 2012. It has been holding up a shelf in my kitchen.'],
      ['mul', 'And what is holding up the shelf now?'],
      ['tuti', "Nothing. You'd better come over and have a look at it."],
    ],
  },
  address: {
    pic: 'address', at: '50% 50%', near: true,
    alt: 'From the roof of the hut over the five lit lanes into the low sun exactly at their end, the little car with its lights on in the middle lane, the gate open with a light in it, and at the lower edge the screen with SUNSET LANES.',
    lines: [
      ['dimas', "One, two, three, four, five! He went through all of them, and he didn't have to go round by the main road!"],
      ['mul', 'It says Sunset Lanes on the screen. What does that mean?'],
      ['nayla', "That's our address, Gang Senja. I only put it into English."],
    ],
  },
  'new-neighbour': {
    pic: 'new-neighbour', at: '64% 50%', near: true,
    alt: 'The hut at dusk, a young woman sits at the keyboard with a plate of fried bananas beside her, the whole bench reads the screen, which shows her first line of C++ without its semicolon, and in the boarding house behind them the window of Room Five is lit again.',
    lines: [
      ['mul', "This is our new neighbour from Room Five. We had a meeting about next year, and she wasn't there."],
      ['neighbour', 'I only moved in on Tuesday. They told me it was just one line.'],
      ['tuti', 'There is one character missing. I can wait.'],
      ['nayla', 'You can do it for her this time. But only the one key.'],
    ],
    code: 'cout << "Hello!"',
  },
};

// After a Run.
export const REACT = {
  // The first time something happens.
  first: {
    passed: [
      ['kus', "Two knocks on the drum mean that your program works. Please don't add a third one. Three knocks mean fire, and then people come with buckets."],
      ['mul', "It works, and there's a new light on. I told everybody yesterday that it was finished, so I'm very glad."],
    ],
    wrong: [
      ['tuti', "That isn't what we asked for, and the whole bench has already read it. Take your time, nobody is leaving."],
      ['nayla', "That's not the right answer. Pak Mul has already clapped, but he claps at everything."],
    ],
    build: [
      ['mul', 'It came back with a pencil ring round one line. My form for the street lamps came back four times, and we did get the lamps.'],
      ['tuti', 'It came back like a form from the district office, with a pencil ring round one line. At least this one comes back on the same day.'],
    ],
    crash: [
      ['jali', "The fuse is out and the whole lane is dark. It wasn't my car this time, I was standing next to it."],
      ['romlah', 'The whole lane went dark, so I ran home to switch off my iron. Now they tell me it was your program.'],
    ],
    endless: [
      ['nayla', "It didn't stop, so Pak Mul started a speech, and then he didn't stop either. I pulled out the plug."],
      ['mul', 'I was just getting to my second point when somebody pulled out the plug. Your program was still going as well.'],
    ],
  },
  // From then on. tired: after many failed runs on one mission.
  later: {
    passed: [
      ['tuti', 'That is correct. I have put a tick next to it.'],
      ['nayla', "It's right. My cousin tried to break it, and he couldn't."],
      ['mul', "Very good. I'll go and tell the others."],
      ['jali', "It runs well. I'd leave it like that."],
      ['mei', 'It works. I could see that from my shop.'],
      ['tuti', 'Everything is as it should be. Thank you.'],
      ['nayla', 'It passed all the tests. I went through the list twice.'],
      ['mul', 'I always said that this would work. I said it again this morning.'],
      ['romlah', "It works. Come and have a fried banana while they're still hot."],
      ['jali', 'That one is done. You can put the tools down for a minute.'],
      ['kus', 'I heard two knocks, so it works. I was awake the whole time.'],
      ['nayla', 'This one is finished. You can turn the page.'],
      ['yono', 'I watched the whole thing and I have nothing to complain about.'],
      ['tuti', "No remarks from me. That doesn't happen often."],
    ],
    wrong: [
      ['tuti', 'That is not the right answer yet. I can wait.'],
      ['nayla', 'Read the task once more. Every word in it is there for a reason.'],
      ['jali', 'It runs, but it does something different from what you want. Go through it one line at a time.'],
      ['tuti', 'Put the two answers next to each other and look for the first difference.'],
      ['mul', "In principle it's very good. Now it only has to be right as well."],
      ['nayla', 'Do the example by hand first. Then look where your program does it differently.'],
      ['mei', "It isn't right yet. Look at what came out before you change anything."],
      ['jali', "Change one thing and run it again. If you change two, you won't know which one helped."],
      ['tuti', 'At the factory I always looked for the first mistake. The ones after it were often gone when I had fixed that one.'],
      ['nayla', 'Check the spaces and the capital letters too. They count.'],
      ['yono', "That one went past the goal. The game isn't over, so try again."],
      ['mul', "It's not quite what was asked for. Have another look, we're all still here."],
      ['nayla', 'Take the smallest example you can think of and follow it with your finger.'],
      ['romlah', "Not yet. Sit down properly and look at it again, there's no hurry."],
    ],
    build: [
      ['tuti', 'It came back with a ring round one line. Start there.'],
      ['nayla', 'Look at the line in the ring, and then look at the line above it.'],
      ['tuti', 'If there are several remarks, take the first one. The others often go away with it.'],
      ['jali', "It doesn't start yet. That is often something very small."],
      ['mul', "It says 'please complete'. They always write that, even when it's complete."],
      ['nayla', 'The computer reads every single character. Read the line like that too.'],
      ['jali', 'The last thing you changed is a good place to look.'],
      ['mei', 'The form for my shop once came back because the pen was blue. Yours is quicker to fix.'],
      ['tuti', 'Read the remark first, and then go back to your line.'],
      ['nayla', 'Compare it with a line that worked before.'],
      ['mul', "It hasn't run yet, so nothing has gone wrong so far. Correct it and hand it in again."],
      ['mul', 'My forms come back too. I correct the line, and then I take them there again.'],
    ],
    crash: [
      ['jali', "The fuse went. I've put a new one in, so you can try again."],
      ['nayla', 'It stopped in the middle. Try to find the last line that still worked.'],
      ['mul', 'Stay where you are, the light is coming back.'],
      ['tuti', 'It started and then it went dark. Go through it in order and see how far it gets.'],
      ['romlah', 'I was frying when the light went, so some of the bananas are very brown today.'],
      ['jali', 'A fuse goes for a reason. Look for it first, and then press Run again.'],
      ['nayla', 'Follow it by hand with a small example until you come to the place where it stops.'],
      ['kus', 'I have a torch here. Take your time and read your code once more.'],
    ],
    endless: [
      ['nayla', 'It was still running, so I pulled out the plug.'],
      ['tuti', "It had enough time and it wasn't finished. Check how often it does the same thing."],
      ['jali', "The engine was running, but we didn't get anywhere. I've switched it off."],
      ['mul', 'I still had a few points to make, but somebody has switched off the microphone.'],
      ['nayla', 'Follow the first few rounds with a pencil and write down what changes.'],
      ['yono', 'It was still going after full time, so I blew the whistle. You can start again.'],
      ['tuti', 'Look at how it is supposed to finish, and then check if it ever gets there.'],
      ['mul', 'Nothing is broken. It took too long, so we switched it off.'],
    ],
    tired: [
      ['tuti', 'Leave it for ten minutes. It will still be here, and so will I.'],
      ['jali', "I've had engines like that. I left them alone for a night, and in the morning I saw it."],
      ['nayla', "You don't have to finish it today. I've marked the page for you."],
      ['mul', 'Nobody is in a hurry here. Go and eat something first.'],
      ['nayla', "Read it out loud to me, one line at a time. I'll just listen."],
      ['jali', 'This is a hard one. Use the hints if you like, I ask other mechanics too.'],
      ['romlah', "I've put some tea next to you. Drink it while it's warm."],
      ['tuti', 'You have worked on this for a long time. Read the task again from the top, as if it were new.'],
      ['mul', "What you've written stays here. You can come back to it tomorrow."],
      ['kus', "I'll leave the light on here. Come back whenever you like."],
    ],
  },
};
