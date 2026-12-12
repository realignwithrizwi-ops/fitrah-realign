export interface FeelingOption {
  id: string;
  label: string;
}

export interface ThoughtOption {
  id: string;
  text: string;
  verse: string;
  realign_prompt: string;
}

export interface ShiftOption {
  id: string;
  moment: string;
  text: string;
}

export interface PracticalIdeaItem {
  title: string;
  text: string;
}

export interface PracticalIdeas {
  intro: string | null;
  items: PracticalIdeaItem[];
}

export interface ReflectionOptionContent {
  option_id: string;
  group: string;
  title: string;
  published: boolean;
  feelings: FeelingOption[];
  thoughts: ThoughtOption[];
  question: string;
  realign_prompt: string;
  shifts: ShiftOption[];
  practical_ideas: PracticalIdeas;
  care_note: string | null;
}

/**
 * Written content layer (Layer 1 of 3).
 * Static, data-driven content authored for Fitrah Realign.
 * Never mutated by user activity and kept strictly separate from
 * Quran API data (Layer 2) and on-device journey records (Layer 3).
 */
export const REFLECTION_OPTIONS: ReflectionOptionContent[] = [
  {
    option_id: "suhoor-iftar-prep",
    group: "What I carry",
    title: "Suhoor and iftar prep take all my time and energy",
    published: true,
    feelings: [
      { id: "exhausted", label: "Exhausted" },
      { id: "overwhelmed", label: "Overwhelmed" },
      { id: "guilty", label: "Guilty" },
      { id: "frustrated", label: "Frustrated" },
      { id: "unappreciated", label: "Unappreciated" },
      { id: "left-out", label: "Left out" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "If I'm in the kitchen all day, am I even making the most of Ramadan?",
        verse: "16:97",
        realign_prompt:
          "As you read this, what goodness are you overlooking in your everyday efforts?",
      },
      {
        id: "t2",
        text: "Everyone else gets time for worship, but I barely get a moment.",
        verse: "17:19",
        realign_prompt:
          "As you read this, what effort are you dismissing simply because it goes unseen?",
      },
      {
        id: "t3",
        text: "I should be able to manage everything without feeling exhausted.",
        verse: "4:28",
        realign_prompt:
          "As you read this, what are you holding onto that you don't have to carry alone?",
      },
    ],
    question:
      "What expectation are you placing on yourself that might be making this harder?",
    realign_prompt:
      "As you read this, what expectation could you release today, while recognising the capacity Allah has given you?",
    shifts: [
      {
        id: "s1",
        moment: "Before cooking",
        text: "Renew your intention: Ya Allah, accept this effort from me. I'm doing this with love and care for my family, seeking Your pleasure.",
      },
      {
        id: "s2",
        moment: "While cooking",
        text: "Pick one task, like stirring or chopping, and let it be a moment for quiet dhikr in your own words.",
      },
      {
        id: "s3",
        moment: "Before iftar",
        text: "Pause for a minute and make du'a for yourself, too.",
      },
    ],
    practical_ideas: {
      intro:
        "You don't have to prepare everything from scratch every day. Here are a few ways to make your Ramadan easier.",
      items: [
        {
          title: "Make suhoor easier",
          text: "Prepare overnight oats, boiled eggs or other quick meal options before bed. Set out what you'll need for the morning.",
        },
        {
          title: "Prepare ahead",
          text: "Batch-prepare ingredients, freeze snacks or marinate proteins on a day when you have more energy.",
        },
        {
          title: "Keep iftar simple",
          text: "Dates, water, one main dish and a simple side can be enough. You don't need an elaborate spread every evening.",
        },
        {
          title: "Share the responsibility",
          text: "Ask family members to help with preparation or cleanup. You don't have to carry the entire workload alone.",
        },
      ],
    },
    care_note: null,
  },
  {
    option_id: "work-low-energy",
    group: "What I carry",
    title: "Work leaves me with very little energy",
    published: true,
    feelings: [
      { id: "drained", label: "Drained" },
      { id: "overwhelmed", label: "Overwhelmed" },
      { id: "guilty", label: "Guilty" },
      { id: "mentally-exhausted", label: "Mentally exhausted" },
      { id: "disconnected", label: "Disconnected" },
      { id: "frustrated", label: "Frustrated" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "I give so much to work that I have nothing left for Allah.",
        verse: "28:77",
        realign_prompt:
          "As you read this, what might balance look like without neglecting either your worldly responsibilities or your Hereafter?",
      },
      {
        id: "t2",
        text: "When I'm tired, my worship doesn't feel meaningful.",
        verse: "64:16",
        realign_prompt:
          "As you read this, what would worship look like if you honoured your capacity today?",
      },
      {
        id: "t3",
        text: "I'll make more time for worship when the weekend comes.",
        verse: "57:16",
        realign_prompt:
          "As you read this, what are you waiting for before you give Allah a moment of your attention?",
      },
    ],
    question:
      "What is one small way you could make space for Allah today, within the energy you have?",
    realign_prompt:
      "As you read this, what feels possible within the energy you have today?",
    shifts: [
      {
        id: "s1",
        moment: "During work",
        text: "Use your break to step away from your screen, rest your eyes or take a few quiet minutes.",
      },
      {
        id: "s2",
        moment: "Before iftar",
        text: "Put your phone away for two minutes and make du'a in your own words.",
      },
      {
        id: "s3",
        moment: "Before sleep",
        text: "Recall one thing from today you're grateful to Allah for.",
      },
    ],
    practical_ideas: {
      intro:
        "Small adjustments to your workday and home routine can help you preserve your energy.",
      items: [
        {
          title: "Plan around your energy",
          text: "Tackle demanding tasks when your concentration is highest. Leave routine tasks for lower-energy periods, where possible.",
        },
        {
          title: "Take proper breaks",
          text: "Use your lunch break to rest, pray Dhuhr without rushing or take a short power nap if possible. Step away from screens for a few minutes during the day.",
        },
        {
          title: "Reduce the second shift at home",
          text: "Simplify iftar, prepare ingredients ahead and share household responsibilities. You don't have to manage everything after work.",
        },
        {
          title: "Protect your sleep",
          text: "Try to maintain a consistent block of uninterrupted sleep. Avoid sacrificing all your rest to fit in extra activities.",
        },
      ],
    },
    care_note: null,
  },
  {
    option_id: "physically-tired",
    group: "What I carry",
    title: "I'm physically tired and low",
    published: true,
    feelings: [
      { id: "physically-exhausted", label: "Physically exhausted" },
      { id: "weak-or-lightheaded", label: "Weak or lightheaded" },
      {
        id: "unwell-health-discomfort",
        label: "Unwell or experiencing health-related discomfort",
      },
      { id: "irritable", label: "Irritable" },
      { id: "unmotivated", label: "Unmotivated" },
      { id: "emotionally-low", label: "Emotionally low" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "If I can't do as much worship as others, I'm falling behind.",
        verse: "73:20",
        realign_prompt:
          "As you read this, what feels possible when you stop measuring your effort against someone else's?",
      },
      {
        id: "t2",
        text: "I should push through my tiredness instead of slowing down.",
        verse: "2:195",
        realign_prompt:
          "As you read this, what might change if you treated your body's needs with care instead of resistance?",
      },
      {
        id: "t3",
        text: "If my body or health limits me, I'm missing out on Ramadan.",
        verse: "48:17",
        realign_prompt:
          "As you read this, what blame are you placing on yourself for a limitation you didn't choose?",
      },
    ],
    question:
      "What would it look like to honour your body's needs without feeling guilty about it?",
    realign_prompt:
      "As you read this, what does your body need from you right now?",
    shifts: [
      {
        id: "s1",
        moment: "At suhoor",
        text: "Give yourself time for a nourishing meal and hydrate well between iftar and suhoor.",
      },
      {
        id: "s2",
        moment: "After iftar",
        text: "Allow yourself to rest and recover before taking on other responsibilities.",
      },
      {
        id: "s3",
        moment: "Before sleep",
        text: "Prioritise rest. If you have the energy, spend a few quiet minutes with the Quran.",
      },
    ],
    practical_ideas: {
      intro: null,
      items: [
        {
          title: "Nourish yourself",
          text: "Include protein, fibre-rich carbohydrates and healthy fats in your meals.",
        },
        {
          title: "Listen to your body",
          text: "Try gentle stretching or a short walk only if you feel well enough. Don't push through dizziness or weakness.",
        },
        {
          title: "Stay hydrated",
          text: "Drink water regularly between iftar and suhoor.",
        },
        {
          title: "Protect your sleep",
          text: "Aim for adequate, uninterrupted sleep and rest when needed.",
        },
      ],
    },
    care_note:
      "If you have diabetes, low blood pressure or another health condition, speak to your healthcare professional about fasting safely. If you feel faint, dizzy or unwell, don't push through it; seek appropriate medical advice. For what Islam allows when you are ill, please ask a trusted scholar.",
  },
  {
    option_id: "mother-disconnected",
    group: "What I carry",
    title: "I feel disconnected as a mother",
    published: true,
    feelings: [
      { id: "disconnected", label: "Disconnected" },
      { id: "guilty", label: "Guilty" },
      { id: "overwhelmed", label: "Overwhelmed" },
      { id: "exhausted", label: "Exhausted" },
      { id: "frustrated", label: "Frustrated" },
      { id: "nostalgic", label: "Nostalgic for how Ramadan used to feel" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "I've lost the Ramadan I used to have before becoming a mother.",
        verse: "25:74",
        realign_prompt:
          "As you read this, what might a meaningful Ramadan look like in this season of motherhood?",
      },
      {
        id: "t2",
        text: "I can't focus on worship with the children constantly needing me.",
        verse: "31:14",
        realign_prompt:
          "As you read this, what expectation of yourself could you soften in this season?",
      },
      {
        id: "t3",
        text: "Other mothers seem to manage motherhood and Ramadan better than I do.",
        verse: "20:131",
        realign_prompt:
          "As you read this, whose version of motherhood are you using to measure your own?",
      },
    ],
    question:
      "What do you miss most about your earlier Ramadans, and is there one small part of it you could make room for today?",
    realign_prompt:
      "As you read this, what is one small way you could turn to Allah in this season of your life?",
    shifts: [
      {
        id: "s1",
        moment: "With your children",
        text: "Share one short du'a with them. Teach them what it means and make it a little moment of connection.",
      },
      {
        id: "s2",
        moment: "Between chores",
        text: "When you feel overwhelmed, pause for a moment and say: Ya Allah, make this easy for me and accept the effort I am making.",
      },
      {
        id: "s3",
        moment: "When the children sleep",
        text: "Spend a few quiet minutes with the Quran, by reciting or listening, if you have the energy.",
      },
    ],
    practical_ideas: {
      intro:
        "Your children don't have to be separate from your Ramadan. You can gently bring them into it, while allowing yourself room to grow alongside them.",
      items: [
        {
          title: "Include your children in everyday tasks",
          text: "Let them help with age-appropriate chores, such as setting the iftar table, arranging dates or tidying up. Make them feel part of Ramadan.",
        },
        {
          title: "Create small moments of learning",
          text: "When you have the energy, introduce simple activities like learning a short du'a, listening to a Quran story or helping with a good deed. Screens are fine when you need a break.",
        },
        {
          title: "Let go of non-essential expectations",
          text: "Simplify meals, reduce extra commitments and make room for rest. Your home doesn't have to be perfect.",
        },
        {
          title: "Ask for support and protect your rest",
          text: "Share household tasks and childcare where possible. You don't have to carry everything alone.",
        },
      ],
    },
    care_note: null,
  },
  {
    option_id: "comparing-others",
    group: "What I carry",
    title: "Everyone seems to be doing more than me",
    published: true,
    feelings: [
      { id: "inadequate", label: "Inadequate" },
      { id: "guilty", label: "Guilty" },
      { id: "discouraged", label: "Discouraged" },
      { id: "envious", label: "Envious" },
      { id: "pressured", label: "Pressured" },
      { id: "unmotivated", label: "Unmotivated" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "Everyone seems to be finishing the Quran, except me.",
        verse: "47:24",
        realign_prompt:
          "As you read this, what could change if you focused on understanding rather than counting?",
      },
      {
        id: "t2",
        text: "My Ramadan doesn't feel as meaningful as theirs.",
        verse: "49:13",
        realign_prompt:
          "As you read this, what makes a Ramadan meaningful beyond what others can see?",
      },
      {
        id: "t3",
        text: "If I'm not doing what others are doing, I'm falling behind.",
        verse: "6:164",
        realign_prompt:
          "As you read this, what part of your Ramadan is yours to focus on, without comparison?",
      },
    ],
    question:
      "Whose Ramadan are you measuring yours against, and how much do you really know about their journey?",
    realign_prompt:
      "As you read this, what would change if you looked only at your own journey today?",
    shifts: [
      {
        id: "s1",
        moment: "Before salah",
        text: "Notice one quiet good deed you did today, even something small like holding back an unkind reply, that nobody else noticed.",
      },
      {
        id: "s2",
        moment: "Before iftar",
        text: "Make a sincere du'a for the person you find yourself comparing yourself with.",
      },
      {
        id: "s3",
        moment: "After suhoor",
        text: "Choose one act of worship you already do and one way to be more present in it, such as putting your phone away before Fajr.",
      },
    ],
    practical_ideas: {
      intro: "Bring your attention back to your own journey.",
      items: [
        {
          title: "Step away from comparison triggers",
          text: "Take a break from Ramadan social media when it leaves you comparing your worship with others. What you see online is only a glimpse of someone's life, not the full picture.",
        },
        {
          title: "Curate what you follow",
          text: "Unfollow or mute pages that don't support your growth in iman or beneficial knowledge. Make room for content that inspires you without making you feel inadequate.",
        },
        {
          title: "Find connection without comparison",
          text: "Join a low-pressure community moment, such as attending Jumu'ah, sharing a simple iftar with friends or listening to a short reminder. Let connection be a source of encouragement, not pressure.",
        },
        {
          title: "Focus on sincerity, not numbers",
          text: "Rather than trying to match someone else's Quran page count or worship routine, give attention to being present in the acts of worship you choose.",
        },
      ],
    },
    care_note: null,
  },
  {
    option_id: "cannot-fast-or-pray",
    group: "What I carry",
    title: "I can't fast or pray right now",
    published: true,
    feelings: [
      { id: "left-out", label: "Left out" },
      { id: "disconnected", label: "Disconnected" },
      { id: "guilty", label: "Guilty" },
      { id: "restless", label: "Restless" },
      { id: "disappointed", label: "Disappointed" },
      { id: "spiritually-low", label: "Spiritually low" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "I'm missing the best days of Ramadan.",
        verse: "97:5",
        realign_prompt:
          "As you read this, what connection with Allah is still open to you today?",
      },
      {
        id: "t2",
        text: "Everyone else is worshipping, while I have to sit this out.",
        verse: "9:92",
        realign_prompt:
          "As you read this, what would you like Allah to know about how this feels?",
      },
      {
        id: "t3",
        text: "If I can't pray or fast, I'm not doing enough for Allah.",
        verse: "2:152",
        realign_prompt:
          "As you read this, what is one way you can remember Allah today?",
      },
    ],
    question:
      "What is still open to you today, and what changes when you give yourself permission to embrace it?",
    realign_prompt:
      "As you read this, what is one thing you could turn to Allah with today?",
    shifts: [
      {
        id: "s1",
        moment: "Morning",
        text: "Choose one ayah, explore its meaning and reflect on how you can apply it in your life.",
      },
      {
        id: "s2",
        moment: "Afternoon",
        text: "Do a small act of kindness for someone who is fasting.",
      },
      {
        id: "s3",
        moment: "Night",
        text: "Create a personal du'a list. Write down what you wish to ask Allah, find the Names of Allah that relate to your needs, and call upon Him through them.",
      },
    ],
    practical_ideas: {
      intro: "Explore other ways to stay connected during this time.",
      items: [
        {
          title: "Keep your Ramadan routine",
          text: "Use the usual salah times as gentle reminders to pause, step away from distractions and reconnect with your intentions.",
        },
        {
          title: "Learn something new",
          text: "Listen to a short Islamic lecture, attend a beneficial class or study a topic you've been wanting to understand better.",
        },
        {
          title: "Give through service",
          text: "Help with iftar preparations, support someone in need, care for your family or contribute to a charitable cause.",
        },
        {
          title: "Make space for stillness",
          text: "Reduce unnecessary screen time, spend a few minutes away from distractions and reflect on how your day is going.",
        },
      ],
    },
    care_note:
      "This app doesn't give religious rulings. Scholars differ on some questions about what is open to you during menstruation, pregnancy or illness, so please ask a trusted scholar.",
  },
  {
    option_id: "feeling-alone",
    group: "What I carry",
    title: "I feel alone this Ramadan",
    published: true,
    feelings: [
      { id: "lonely", label: "Lonely" },
      { id: "disconnected", label: "Disconnected" },
      { id: "left-out", label: "Left out" },
      { id: "sad", label: "Sad" },
      { id: "unmotivated", label: "Unmotivated" },
      { id: "homesick", label: "Homesick" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "Everyone else seems to have family around them.",
        verse: "2:186",
        realign_prompt:
          "As you read this, what would you like to turn to Allah with in this moment?",
      },
      {
        id: "t2",
        text: "Ramadan is meant to feel warm, but I'm not experiencing that.",
        verse: "94:6",
        realign_prompt:
          "As you read this, what have you been carrying silently that you haven't put into words?",
      },
      {
        id: "t3",
        text: "I feel like I'm the only one going through this.",
        verse: "50:16",
        realign_prompt:
          "As you read this, where might you find a little ease in the middle of this loneliness?",
      },
    ],
    question:
      "Who is one person you could reach out to this week, even briefly?",
    realign_prompt:
      "As you read this, what would you like to say to Allah about how you feel today?",
    shifts: [
      {
        id: "s1",
        moment: "After suhoor",
        text: "Share a beneficial reminder or a kind message with someone you care about.",
      },
      {
        id: "s2",
        moment: "At iftar",
        text: "Make your iftar feel intentional. Set the table, enjoy your meal without rushing, or join a community iftar.",
      },
      {
        id: "s3",
        moment: "Before salah",
        text: "Create a cosy salah corner with a clean prayer mat, a cushion and soft lighting.",
      },
    ],
    practical_ideas: {
      intro:
        "Create small moments of connection and comfort throughout your day.",
      items: [
        {
          title: "Make solo meals easier",
          text: "Keep a few simple iftar options ready so preparing food for one doesn't become another source of exhaustion.",
        },
        {
          title: "Find your community",
          text: "Look for a local sisters' halaqah, mosque gathering or community iftar. Even attending once a week can give you something to look forward to.",
        },
        {
          title: "Create a connection ritual",
          text: "Arrange a short weekly call with family or a friend. Having a regular moment to catch up can make the week feel less isolating.",
        },
        {
          title: "Use moments of solitude for quiet du'a",
          text: "Let the quiet moments be a space to speak to Allah in your own words, without needing to fix anything.",
        },
      ],
    },
    care_note: null,
  },
  {
    option_id: "last-ten-nights",
    group: "What I carry",
    title: "I worry about the last ten nights",
    published: true,
    feelings: [
      { id: "anxious", label: "Anxious" },
      { id: "overwhelmed", label: "Overwhelmed" },
      { id: "unprepared", label: "Unprepared" },
      { id: "tired", label: "Tired" },
      { id: "pressured", label: "Pressured" },
      { id: "unsure-where-to-begin", label: "Unsure where to begin" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "If I don't make the most of these nights, my whole Ramadan is wasted.",
        verse: "99:7",
        realign_prompt:
          "As you read this, what small good might you be overlooking in your Ramadan?",
      },
      {
        id: "t2",
        text: "I'm too tired to give these nights the attention they deserve.",
        verse: "97:3",
        realign_prompt:
          "As you read this, what can you bring to these nights without exceeding your capacity?",
      },
      {
        id: "t3",
        text: "I don't know what to do beyond my usual worship.",
        verse: "7:55",
        realign_prompt:
          "As you read this, what quiet du'a has been sitting in your heart?",
      },
    ],
    question:
      "If you could bring only one thing to these nights, what would you want it to be?",
    realign_prompt:
      "As you read this, what is one small thing you want to carry into these nights?",
    shifts: [
      {
        id: "s1",
        moment: "Tonight",
        text: "Prepare a personal du'a list. Write down what you want to ask Allah and keep it somewhere accessible.",
      },
      {
        id: "s2",
        moment: "At suhoor",
        text: "Eat a filling, balanced meal and hydrate well to support your energy for ibadah.",
      },
      {
        id: "s3",
        moment: "At iftar",
        text: "Pause and name one blessing from the day. Thank Allah for it.",
      },
    ],
    practical_ideas: {
      intro:
        "Make space for worship by simplifying other parts of your day.",
      items: [
        {
          title: "Make room for night prayer",
          text: "If possible, join a congregational qiyam at your local mosque or arrange to pray with family. Having a shared routine can help you stay motivated.",
        },
        {
          title: "Give in charity",
          text: "Set aside a small amount for sadaqah, support a cause you care about or help someone in need. Make giving part of your last-ten-nights plan.",
        },
        {
          title: "Simplify your meals and responsibilities",
          text: "Keep iftar simple, prepare what you can ahead of time and let go of non-essential tasks. Save some of your energy for the nights.",
        },
        {
          title: "Give attention to your akhlaq",
          text: "Be mindful of your words, gaze and what you listen to or watch. Step away from backbiting, arguments and distractions that take you away from your intentions.",
        },
      ],
    },
    care_note: null,
  },
  {
    option_id: "ibadah-routine",
    group: "What I carry",
    title: "My ibadah feels like routine",
    published: true,
    feelings: [
      { id: "disconnected", label: "Disconnected" },
      { id: "distracted", label: "Distracted" },
      { id: "unmoved", label: "Unmoved" },
      { id: "restless", label: "Restless" },
      { id: "guilty", label: "Guilty" },
      { id: "spiritually-numb", label: "Spiritually numb" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "I'm praying, but my heart doesn't feel present.",
        verse: "20:14",
        realign_prompt:
          "As you read this, what could help you become more present in your next prayer?",
      },
      {
        id: "t2",
        text: "I don't feel connected to Allah the way I wish I did.",
        verse: "39:53",
        realign_prompt:
          "As you read this, what would coming back to Allah, just as you are, look like?",
      },
      {
        id: "t3",
        text: "I need to do more worship to feel that connection.",
        verse: "67:2",
        realign_prompt:
          "As you read this, what could you bring more presence to, instead of adding more?",
      },
    ],
    question:
      "What might be distracting your heart from turning towards Allah?",
    realign_prompt:
      "As you read this, what is one thing you could bring to Allah in your next prayer?",
    shifts: [
      {
        id: "s1",
        moment: "Before takbir",
        text: "Take three slow breaths and remind yourself of Whom you are about to stand before.",
      },
      {
        id: "s2",
        moment: "In sujood",
        text: "After your prescribed dhikr, share what's weighing on your heart.",
      },
      {
        id: "s3",
        moment: "After salah",
        text: "Spend a moment in istighfar and speak to Allah through your own du'a, asking Him to bring your heart closer to Him.",
      },
    ],
    practical_ideas: {
      intro:
        "Bring more awareness and presence into your salah, one step at a time.",
      items: [
        {
          title: "Prepare before salah",
          text: "Put your phone away, avoid rushing your wudu and give yourself a moment to transition from your daily activities into prayer.",
        },
        {
          title: "Understand what you recite",
          text: "Start with the meaning of Surah Al-Fatihah and the adhkar you say in salah. Understanding even a few phrases can help you become more attentive.",
        },
        {
          title: "Slow down your movements",
          text: "Give yourself time in ruku, sujood and the transitions between positions. Avoid rushing to finish.",
        },
        {
          title: "Return your attention gently",
          text: "When your mind wanders, don't get frustrated with yourself. Gently bring your attention back to the words and movements of salah.",
        },
      ],
    },
    care_note: null,
  },
  {
    option_id: "phone-pulling-me-away",
    group: "What I carry",
    title: "My phone keeps pulling me away",
    published: true,
    feelings: [
      { id: "distracted", label: "Distracted" },
      { id: "guilty", label: "Guilty" },
      { id: "frustrated", label: "Frustrated" },
      { id: "restless", label: "Restless" },
      { id: "scattered", label: "Scattered" },
      { id: "disappointed-in-myself", label: "Disappointed in myself" },
    ],
    thoughts: [
      {
        id: "t1",
        text: "I open my phone for a minute and an hour disappears.",
        verse: "103:1-3",
        realign_prompt:
          "As you read this, if this next hour will never return, what do you want to spend it on?",
      },
      {
        id: "t2",
        text: "I keep procrastinating on my tasks and get lost in social media.",
        verse: "94:7-8",
        realign_prompt:
          "As you read this, what is one task you already know you could stand up and begin right now?",
      },
      {
        id: "t3",
        text: "I've already wasted so much time, so there's no point trying now.",
        verse: "11:114",
        realign_prompt:
          "As you read this, what is one good thing you could start this minute, however small?",
      },
    ],
    question:
      "What are you often reaching for when you pick up your phone, and what do you actually need in that moment?",
    realign_prompt:
      "As you read this, what is one small way you could turn your heart back to remembrance and rest?",
    shifts: [
      {
        id: "s1",
        moment: "Before sleep",
        text: "Charge your phone away from your bed tonight.",
      },
      {
        id: "s2",
        moment: "Before salah",
        text: "Keep your phone physically out of reach, and give your salah your full attention.",
      },
      {
        id: "s3",
        moment: "At suhoor",
        text: "Anchor your day around salah.",
      },
    ],
    practical_ideas: {
      intro: null,
      items: [
        {
          title: "Turn off non-essential notifications",
          text: "Keep only the ones you truly need.",
        },
        {
          title: "Set a gentle limit on your most-used app",
          text: "A small pause breaks the scroll.",
        },
        {
          title: "Make your screen black and white at night",
          text: "It makes scrolling less tempting.",
        },
        {
          title: "Move your Quran app to your home screen",
          text: "Make the better choice the easier one.",
        },
      ],
    },
    care_note: null,
  },
];

export function getPublishedOptions(): ReflectionOptionContent[] {
  return REFLECTION_OPTIONS.filter((opt) => opt.published);
}

export function getOptionById(
  optionId: string,
): ReflectionOptionContent | undefined {
  return REFLECTION_OPTIONS.find((opt) => opt.option_id === optionId);
}
