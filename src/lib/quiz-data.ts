export const quizData = [
  // LEVEL 1
  {
    order: 1,
    title: "LEVEL 1: Story Basics",
    description: "Introduction to Situation, Complication, and Resolution.",
    phase: {
      order: 1,
      title: "Phase 1",
      duration: 60, 
      questions: [
        {
          order: 1,
          question: "Which of these is the best Situation for a story?",
          options: [
            { text: "My shoe got stuck in the drain.", isCorrect: false },
            { text: "I walked into school and greeted my friends.", isCorrect: true },
            { text: "I had no idea what to do next.", isCorrect: false },
            { text: "Everyone started laughing at me.", isCorrect: false },
          ],
        },
        {
          order: 2,
          question: "Which sentence shows a clear Situation?",
          options: [
            { text: "The ball was gone, and we didn’t know where it went.", isCorrect: false },
            { text: "The match was ruined, and nobody was happy.", isCorrect: false },
            { text: "We kicked the ball around the field during recess.", isCorrect: true }, // cite: 1
            { text: "I shouted loudly at my team.", isCorrect: false },
          ],
        },
        {
          order: 3,
          question: "Choose the sentence that works best as a Situation",
          options: [
            { text: "I sat down at the canteen table with my lunch tray.", isCorrect: true }, // cite: 1
            { text: "Suddenly, my drink spilled everywhere.", isCorrect: false },
            { text: "The teacher was upset because the table was messy.", isCorrect: false },
            { text: "I didn’t know how to clean up the mess.", isCorrect: false },
          ],
        },
        {
          order: 4,
          question: "Which of these is the best Complication for a story?",
          options: [
            { text: "I woke up early for school.", isCorrect: false },
            { text: "My school bus broke down on the way.", isCorrect: true }, // cite: 1
            { text: "I walked into class and said hello.", isCorrect: false },
            { text: "I started doing my homework after dinner.", isCorrect: false },
          ],
        },
        {
          order: 5,
          question: "Which sentence shows a clear Complication?",
          options: [
            { text: "The dog barked happily when it saw me.", isCorrect: false },
            { text: "I found a lost puppy on the street and didn’t know what to do.", isCorrect: true }, // cite: 1
            { text: "I walked my dog in the park.", isCorrect: false },
            { text: "I gave my dog some food.", isCorrect: false },
          ],
        },
        {
          order: 6,
          question: "Choose the best Complication.",
          options: [
            { text: "The lights suddenly went out during the movie.", isCorrect: true }, // cite: 1
            { text: "We bought tickets for the movie.", isCorrect: false },
            { text: "We sat down with our popcorn.", isCorrect: false },
            { text: "Everyone clapped at the end.", isCorrect: false },
          ],
        },
        {
          order: 7,
          question: "Which of these is the best Resolution to end the story? Situation: You spill your drink in the canteen. Complication: The table is messy and your friends look upset.",
          options: [
            { text: "I shouted at my friends.", isCorrect: false },
            { text: "I wiped the table and said sorry.", isCorrect: true }, // cite: 1
            { text: "I walked away and ignored it.", isCorrect: false },
            { text: "I knocked over more drinks.", isCorrect: false },
          ],
        },
        {
          order: 8,
          question: "Which sentence shows a good Resolution? Situation: You were playing football. Complication: The ball got stuck on the roof.",
          options: [
            { text: "We gave up and sat quietly.", isCorrect: false },
            { text: "We argued about whose fault it was.", isCorrect: false },
            { text: "We asked the school guard for help to get the ball down.", isCorrect: true }, // cite: 2
            { text: "We all went home sadly.", isCorrect: false },
          ],
        },
        {
          order: 9,
          question: "Choose the best Resolution (ending). Situation: You are taking a test. Complication: Your pencil breaks.",
          options: [
            { text: "I borrowed a pencil from a friend and continued writing.", isCorrect: true }, // cite: 2
            { text: "I stopped the test and gave up.", isCorrect: false },
            { text: "I shouted at the teacher.", isCorrect: false },
            { text: "I left the classroom.", isCorrect: false },
          ],
        },
        {
          order: 10,
          question: "Read the sentences below. Which one is the best ending (Resolution) for this story? Situation: I was walking home after school. Complication: Suddenly, dark clouds gathered and it started raining heavily.",
          options: [
            { text: "I ran quickly to the nearest shop to stay dry.", isCorrect: true }, // cite: 2
            { text: "I walked slowly and ignored the rain.", isCorrect: false },
            { text: "I forgot my umbrella at home.", isCorrect: false },
            { text: "I saw my friend eating ice cream.", isCorrect: false },
          ],
        },
      ],
    },
  },

  // LEVEL 2
  {
    order: 2,
    title: "LEVEL 2: Expanding the Narrative",
    description: "Focus on more challenging situations and resolutions.",
    phase: {
      order: 1,
      title: "Phase 1",
      duration: 60,
      questions: [
        {
          order: 1,
          question: "Which sentence is the best Situation for a story?",
          options: [
            { text: "I walked into the exam hall and looked for my seat.", isCorrect: true }, // cite: 3
            { text: "My pencil broke in the middle of the test.", isCorrect: false },
            { text: "I didn’t know any of the answers and panicked.", isCorrect: false },
            { text: "I borrowed a pen from my friend to finish the paper.", isCorrect: false },
          ],
        },
        {
          order: 2,
          question: "Choose the sentence that works best as a Situation.",
          options: [
            { text: "My football team was warming up before the match started.", isCorrect: true }, // cite: 3
            { text: "The referee blew the whistle and gave us a penalty.", isCorrect: false },
            { text: "Our opponents scored the winning goal at the last minute.", isCorrect: false },
            { text: "We all cheered loudly when we won.", isCorrect: false },
          ],
        },
        {
          order: 3,
          question: "Which is the clearest Situation to start a picnic story?",
          options: [
            { text: "My family unpacked sandwiches and drinks under a big shady tree.", isCorrect: true }, // cite: 3
            { text: "Ants crawled all over the food, and my sister screamed.", isCorrect: false },
            { text: "We quickly packed up and ran back to the car.", isCorrect: false },
            { text: "I told my family it was the best picnic ever.", isCorrect: false },
          ],
        },
        {
          order: 4,
          question: "Which of these is the best Complication for a story?",
          options: [
            { text: "I entered the library and chose a book.", isCorrect: false },
            { text: "Suddenly, the lights went out and the room was in darkness.", isCorrect: true }, // cite: 3
            { text: "I read quietly at the table.", isCorrect: false },
            { text: "The librarian thanked me for returning the book.", isCorrect: false },
          ],
        },
        {
          order: 5,
          question: "Choose the sentence that works best as a Complication.",
          options: [
            { text: "My friends and I prepared our bicycles for a ride.", isCorrect: false },
            { text: "On the way, my tyre burst, and I was stuck on the roadside.", isCorrect: true }, // cite: 3
            { text: "We parked our bicycles and went home happily.", isCorrect: false },
            { text: "I cleaned and polished my bicycle in the garage.", isCorrect: false },
          ],
        },
        {
          order: 6,
          question: "Which sentence shows a clear Complication?",
          options: [
            { text: "I packed my bag and walked to the bus stop.", isCorrect: false },
            { text: "The bus never arrived, and I was late for school.", isCorrect: true }, // cite: 4
            { text: "I greeted my teacher when I reached school.", isCorrect: false },
            { text: "I enjoyed my lessons for the day.", isCorrect: false },
          ],
        },
        {
          order: 7,
          question: "Situation: You are having a class debate. Complication: Halfway through, you forget your points and freeze. Which is the best Resolution?",
          options: [
            { text: "I stood silently until the teacher told me to sit down.", isCorrect: false },
            { text: "I quickly made up random ideas that didn’t match the topic.", isCorrect: false },
            { text: "I took a deep breath, used my notes, and continued speaking.", isCorrect: true }, // cite: 4
            { text: "I walked out of the classroom angrily.", isCorrect: false },
          ],
        },
        {
          order: 8,
          question: "Situation: You are playing an online game tournament. Complication: Your internet suddenly disconnects in the middle of the match. What is the best Resolution?",
          options: [
            { text: "I shouted loudly at my computer.", isCorrect: false },
            { text: "I waited for the internet to reconnect and rejoined calmly.", isCorrect: true }, // cite: 4
            { text: "I quit gaming forever.", isCorrect: false },
            { text: "I blamed my teammates for losing.", isCorrect: false },
          ],
        },
        {
          order: 9,
          question: "Situation: You are cooking noodles for lunch. Complication: You realise halfway that you forgot to add salt. Which is the best Resolution?",
          options: [
            { text: "I threw away the whole pot of noodles.", isCorrect: false },
            { text: "I pretended it was fine and served it anyway.", isCorrect: false },
            { text: "I added some salt before serving and explained why it tasted different.", isCorrect: true }, // cite: 5
            { text: "I got angry and left the kitchen.", isCorrect: false },
          ],
        },
      ],
    },
  },
  // LEVEL 3
  {
    order: 3,
    title: "LEVEL 3: Advanced Problem-Solving",
    description: "Focus on crisis management and teamwork-based resolutions.",
    phase: {
      order: 1,
      title: "Phase 1",
      duration: 60,
      questions: [
        {
          order: 1,
          question: "Which is the best Situation to start a story?",
          options: [
            { text: "I packed my bag the night before, excited for the school camping trip.", isCorrect: true }, // cite: 6
            { text: "My tent collapsed in the middle of the night, and I got wet.", isCorrect: false },
            { text: "I didn’t know what to do when the campfire went out.", isCorrect: false },
            { text: "Everyone laughed as we finally roasted the marshmallows.", isCorrect: false },
          ],
        },
        {
          order: 2,
          question: "Choose the most suitable Situation for a sports story.",
          options: [
            { text: "Our team gathered in the changing room, tying our shoelaces and preparing for the big match.", isCorrect: true }, // cite: 6
            { text: "The referee blew the whistle and ended the game.", isCorrect: false },
            { text: "Our team was angry because we had lost.", isCorrect: false },
            { text: "We celebrated with cheers after the final goal.", isCorrect: false },
          ],
        },
        {
          order: 3,
          question: "Which sentence works best as a Situation?",
          options: [
            { text: "The hall was filled with parents and students waiting for the concert to begin.", isCorrect: true }, // cite: 6
            { text: "Halfway through the concert, the sound system broke.", isCorrect: false },
            { text: "The performers froze on stage, unsure what to do.", isCorrect: false },
            { text: "Everyone clapped loudly as the concert ended.", isCorrect: false },
          ],
        },
        {
          order: 4,
          question: "Which is the clearest Complication?",
          options: [
            { text: "I stood nervously on stage, but then forgot my lines halfway through the play.", isCorrect: true }, // cite: 6
            { text: "My drama teacher handed me the script during rehearsal.", isCorrect: false },
            { text: "I took a bow while the audience clapped.", isCorrect: false },
            { text: "I greeted my classmates before the performance began.", isCorrect: false },
          ],
        },
        {
          order: 5,
          question: "Choose the best Complication for a camping story.",
          options: [
            { text: "We pitched our tents near the riverbank.", isCorrect: false },
            { text: "In the middle of the night, heavy rain flooded into our tent.", isCorrect: true }, // cite: 7
            { text: "We sat together sharing jokes around the fire.", isCorrect: false },
            { text: "The sun was shining brightly the next morning.", isCorrect: false },
          ],
        },
        {
          order: 6,
          question: "Which sentence shows a strong Complication?",
          options: [
            { text: "Our science group prepared our project models carefully.", isCorrect: false },
            { text: "Just before presenting, one of the models broke into pieces.", isCorrect: true }, // cite: 7
            { text: "The teacher praised our teamwork after the presentation.", isCorrect: false },
            { text: "We placed the finished models on the classroom table.", isCorrect: false },
          ],
        },
        {
          order: 7,
          question: "Situation: You are doing a class presentation. Complication: Halfway through, your laptop suddenly shuts down. What is the best Resolution?",
          options: [
            { text: "Stop the presentation and sit down quietly.", isCorrect: false },
            { text: "Borrow a classmate’s laptop or continue speaking using your notes.", isCorrect: true }, // cite: 7
            { text: "Complain loudly about the broken laptop.", isCorrect: false },
            { text: "Refuse to finish the presentation.", isCorrect: false },
          ],
        },
        {
          order: 8,
          question: "Situation: You are in a swimming competition. Complication: You slip at the start and lose time. What is the best Resolution?",
          options: [
            { text: "Swim as fast as you can to catch up and finish the race.", isCorrect: true }, // cite: 8
            { text: "Stop swimming and leave the pool.", isCorrect: false },
            { text: "Splash water at the other competitors.", isCorrect: false },
            { text: "Argue with the referee after the race.", isCorrect: false },
          ],
        },
        {
          order: 9,
          question: "Situation : Your group is building a tower with straws for a science activity. Complication: Just before judging, the tower falls apart. What is the best Resolution?",
          options: [
            { text: "Rebuild quickly with teamwork and explain your idea to the judges.", isCorrect: true }, // cite: 8
            { text: "Blame your teammates for being careless.", isCorrect: false },
            { text: "Leave the broken tower and refuse to try again.", isCorrect: false },
            { text: "Hide the project so nobody can see it.", isCorrect: false },
          ],
        },
        {
          order: 10,
          question: "Situation: Your class is preparing for a big performance on Parents’ Day. Complication: On the morning of the show, the main performer falls sick and cannot come. What is the best Resolution?",
          options: [
            { text: "Cancel the performance and apologise to the parents.", isCorrect: false },
            { text: "Complain loudly that the event is ruined.", isCorrect: false },
            { text: "Ask another classmate to step in, adjust the roles quickly, and perform as best as possible.", isCorrect: true }, // cite: 8
            { text: "Sit quietly and wait for the teacher to solve the problem alone.", isCorrect: false },
          ],
        },
      ],
    },
  },
];