const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

try { require('dotenv').config(); } catch (_) {}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/quizhub';

const quizzes = [
  {
    title: 'General Knowledge',
    description: 'Test your general knowledge across a wide range of topics from around the world.',
    questions: [
      { questionText: 'What is the capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], correctAnswerIndex: 2 },
      { questionText: 'How many bones are in the adult human body?', options: ['186', '206', '226', '196'], correctAnswerIndex: 1 },
      { questionText: 'What is the smallest country in the world?', options: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'], correctAnswerIndex: 2 },
      { questionText: 'Which language has the most native speakers?', options: ['English', 'Mandarin Chinese', 'Spanish', 'Hindi'], correctAnswerIndex: 1 },
      { questionText: 'What year did the Titanic sink?', options: ['1910', '1912', '1914', '1908'], correctAnswerIndex: 1 },
      { questionText: 'Who painted the Mona Lisa?', options: ['Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Donatello'], correctAnswerIndex: 2 },
      { questionText: 'What is the largest desert in the world?', options: ['Sahara', 'Arabian', 'Antarctic', 'Gobi'], correctAnswerIndex: 2 },
      { questionText: 'How many continents are there?', options: ['5', '6', '7', '8'], correctAnswerIndex: 2 },
      { questionText: 'What is the speed of light approximately?', options: ['300,000 km/s', '150,000 km/s', '500,000 km/s', '1,000,000 km/s'], correctAnswerIndex: 0 },
      { questionText: 'Who developed the first successful vaccine?', options: ['Louis Pasteur', 'Edward Jenner', 'Marie Curie', 'Robert Koch'], correctAnswerIndex: 1 },
      { questionText: 'Which planet has the most moons?', options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], correctAnswerIndex: 0 },
      { questionText: 'What is the chemical symbol for gold?', options: ['Go', 'Gd', 'Au', 'Ag'], correctAnswerIndex: 2 },
      { questionText: 'Who wrote "1984"?', options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'H.G. Wells'], correctAnswerIndex: 1 },
      { questionText: 'What is the tallest animal in the world?', options: ['Elephant', 'Giraffe', 'Camel', 'Horse'], correctAnswerIndex: 1 },
      { questionText: 'Which country invented paper?', options: ['Japan', 'Korea', 'China', 'India'], correctAnswerIndex: 2 },
      { questionText: 'What gas do plants absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], correctAnswerIndex: 2 },
      { questionText: 'How many teeth does an adult human have?', options: ['28', '32', '30', '34'], correctAnswerIndex: 1 },
      { questionText: 'What is the longest river in the world?', options: ['Amazon', 'Nile', 'Mississippi', 'Yangtze'], correctAnswerIndex: 1 },
      { questionText: 'Who invented the telephone?', options: ['Thomas Edison', 'Nikola Tesla', 'Alexander Graham Bell', 'Guglielmo Marconi'], correctAnswerIndex: 2 },
      { questionText: 'What is the rarest blood type?', options: ['A', 'B', 'AB', 'O'], correctAnswerIndex: 2 },
    ],
  },
  {
    title: 'Science & Nature',
    description: 'Explore the fascinating world of science, from physics to biology and chemistry.',
    questions: [
      { questionText: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'], correctAnswerIndex: 1 },
      { questionText: 'What is the hardest natural substance on Earth?', options: ['Platinum', 'Titanium', 'Diamond', 'Quartz'], correctAnswerIndex: 2 },
      { questionText: 'What planet is closest to the Sun?', options: ['Venus', 'Mercury', 'Earth', 'Mars'], correctAnswerIndex: 1 },
      { questionText: 'What is the main gas in Earth\'s atmosphere?', options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'], correctAnswerIndex: 2 },
      { questionText: 'What is the atomic number of Carbon?', options: ['4', '8', '12', '6'], correctAnswerIndex: 3 },
      { questionText: 'What type of bond involves sharing electrons?', options: ['Ionic', 'Covalent', 'Metallic', 'Hydrogen'], correctAnswerIndex: 1 },
      { questionText: 'How many chromosomes do humans have?', options: ['23', '44', '46', '48'], correctAnswerIndex: 2 },
      { questionText: 'What is the SI unit of force?', options: ['Joule', 'Newton', 'Watt', 'Pascal'], correctAnswerIndex: 1 },
      { questionText: 'Which vitamin is produced by sunlight?', options: ['Vitamin A', 'Vitamin B', 'Vitamin C', 'Vitamin D'], correctAnswerIndex: 3 },
      { questionText: 'What is the boiling point of water in Celsius?', options: ['90', '100', '110', '120'], correctAnswerIndex: 1 },
      { questionText: 'What type of rock is formed from lava?', options: ['Sedimentary', 'Metamorphic', 'Igneous', 'Fossilized'], correctAnswerIndex: 2 },
      { questionText: 'What is the largest organ in the human body?', options: ['Liver', 'Brain', 'Skin', 'Heart'], correctAnswerIndex: 2 },
      { questionText: 'Which element has the chemical symbol Fe?', options: ['Fluorine', 'Francium', 'Iron', 'Fermium'], correctAnswerIndex: 2 },
      { questionText: 'What is the process of plants making food called?', options: ['Respiration', 'Photosynthesis', 'Fermentation', 'Digestion'], correctAnswerIndex: 1 },
      { questionText: 'How many bones are in the human hand?', options: ['19', '27', '24', '22'], correctAnswerIndex: 1 },
      { questionText: 'What is the speed of sound at sea level?', options: ['343 m/s', '500 m/s', '700 m/s', '1000 m/s'], correctAnswerIndex: 0 },
      { questionText: 'Which blood cells fight infection?', options: ['Red blood cells', 'White blood cells', 'Platelets', 'Plasma'], correctAnswerIndex: 1 },
      { questionText: 'What is the pH of pure water?', options: ['5', '6', '7', '8'], correctAnswerIndex: 2 },
      { questionText: 'What galaxy is Earth in?', options: ['Andromeda', 'Milky Way', 'Triangulum', 'Sombrero'], correctAnswerIndex: 1 },
      { questionText: 'Which planet has the Great Red Spot?', options: ['Mars', 'Saturn', 'Jupiter', 'Neptune'], correctAnswerIndex: 2 },
    ],
  },
  {
    title: 'World History',
    description: 'Journey through the milestones of human civilization and historical events.',
    questions: [
      { questionText: 'In which year did World War II end?', options: ['1944', '1945', '1946', '1947'], correctAnswerIndex: 1 },
      { questionText: 'Who was the first President of the United States?', options: ['Thomas Jefferson', 'John Adams', 'George Washington', 'Benjamin Franklin'], correctAnswerIndex: 2 },
      { questionText: 'Which ancient civilization built the pyramids?', options: ['Romans', 'Greeks', 'Egyptians', 'Mesopotamians'], correctAnswerIndex: 2 },
      { questionText: 'What year did the Berlin Wall fall?', options: ['1987', '1988', '1989', '1990'], correctAnswerIndex: 2 },
      { questionText: 'Who discovered America in 1492?', options: ['Vasco da Gama', 'Christopher Columbus', 'Ferdinand Magellan', 'Amerigo Vespucci'], correctAnswerIndex: 1 },
      { questionText: 'Which empire was ruled by Genghis Khan?', options: ['Ottoman', 'Roman', 'Mongol', 'Persian'], correctAnswerIndex: 2 },
      { questionText: 'What was the longest war in history?', options: ['Hundred Years War', 'Thirty Years War', 'Vietnam War', 'Peloponnesian War'], correctAnswerIndex: 0 },
      { questionText: 'Who was the first woman to fly solo across the Atlantic?', options: ['Amelia Earhart', 'Harriet Quimby', 'Bessie Coleman', 'Jacqueline Cochran'], correctAnswerIndex: 0 },
      { questionText: 'Which country gifted the Statue of Liberty to the US?', options: ['Britain', 'Spain', 'France', 'Germany'], correctAnswerIndex: 2 },
      { questionText: 'What ancient wonder was located in Babylon?', options: ['Colossus', 'Hanging Gardens', 'Lighthouse', 'Pyramid'], correctAnswerIndex: 1 },
      { questionText: 'Who was assassinated in 1963 in Dallas?', options: ['Martin Luther King', 'John F. Kennedy', 'Abraham Lincoln', 'Robert Kennedy'], correctAnswerIndex: 1 },
      { questionText: 'Which civilization invented the wheel?', options: ['Egyptian', 'Greek', 'Mesopotamian', 'Chinese'], correctAnswerIndex: 2 },
      { questionText: 'What year did the Titanic sink?', options: ['1910', '1912', '1911', '1913'], correctAnswerIndex: 1 },
      { questionText: 'Who was the last pharaoh of Egypt?', options: ['Nefertiti', 'Hatshepsut', 'Cleopatra', 'Ramesses'], correctAnswerIndex: 2 },
      { questionText: 'Which war was fought between the North and South in the US?', options: ['Revolutionary War', 'Civil War', 'War of 1812', 'Mexican-American War'], correctAnswerIndex: 1 },
      { questionText: 'What did the 19th Amendment grant?', options: ['Freedom of speech', 'Women\'s suffrage', 'Abolition of slavery', 'Right to bear arms'], correctAnswerIndex: 1 },
      { questionText: 'Who was the first Emperor of China?', options: ['Confucius', 'Sun Tzu', 'Qin Shi Huang', 'Kublai Khan'], correctAnswerIndex: 2 },
      { questionText: 'Which city was the capital of the Byzantine Empire?', options: ['Rome', 'Athens', 'Constantinople', 'Alexandria'], correctAnswerIndex: 2 },
      { questionText: 'What year did the French Revolution begin?', options: ['1776', '1789', '1799', '1804'], correctAnswerIndex: 1 },
      { questionText: 'Who painted the ceiling of the Sistine Chapel?', options: ['Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Caravaggio'], correctAnswerIndex: 1 },
    ],
  },
  {
    title: 'World Geography',
    description: 'Challenge your knowledge of countries, capitals, mountains, and oceans.',
    questions: [
      { questionText: 'What is the largest continent by area?', options: ['Africa', 'North America', 'Asia', 'Europe'], correctAnswerIndex: 2 },
      { questionText: 'Which country has the longest coastline?', options: ['Australia', 'Canada', 'Russia', 'USA'], correctAnswerIndex: 1 },
      { questionText: 'What is the highest mountain in Africa?', options: ['Mount Kenya', 'Kilimanjaro', 'Mount Stanley', 'Rwenzori'], correctAnswerIndex: 1 },
      { questionText: 'Which river flows through London?', options: ['Seine', 'Danube', 'Thames', 'Rhine'], correctAnswerIndex: 2 },
      { questionText: 'What is the capital of Japan?', options: ['Seoul', 'Beijing', 'Bangkok', 'Tokyo'], correctAnswerIndex: 3 },
      { questionText: 'Which is the largest lake in Africa?', options: ['Lake Victoria', 'Lake Tanganyika', 'Lake Malawi', 'Lake Chad'], correctAnswerIndex: 0 },
      { questionText: 'How many time zones does Russia have?', options: ['8', '9', '11', '12'], correctAnswerIndex: 2 },
      { questionText: 'What is the smallest ocean in the world?', options: ['Atlantic', 'Indian', 'Arctic', 'Southern'], correctAnswerIndex: 2 },
      { questionText: 'Which country is both in Europe and Asia?', options: ['Greece', 'Turkey', 'Egypt', 'Iran'], correctAnswerIndex: 1 },
      { questionText: 'What is the largest island in the world?', options: ['Madagascar', 'Borneo', 'Greenland', 'New Guinea'], correctAnswerIndex: 2 },
      { questionText: 'Which desert is the hottest in the world?', options: ['Gobi', 'Kalahari', 'Sahara', 'Arabian'], correctAnswerIndex: 2 },
      { questionText: 'What is the capital of Brazil?', options: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'], correctAnswerIndex: 2 },
      { questionText: 'Which mountain range separates Europe from Asia?', options: ['Himalayas', 'Alps', 'Urals', 'Andes'], correctAnswerIndex: 2 },
      { questionText: 'How many countries are in Africa?', options: ['48', '54', '57', '49'], correctAnswerIndex: 1 },
      { questionText: 'What is the deepest point in the ocean?', options: ['Tonga Trench', 'Mariana Trench', 'Puerto Rico Trench', 'Java Trench'], correctAnswerIndex: 1 },
      { questionText: 'Which European country has the most castles?', options: ['France', 'Germany', 'Italy', 'Spain'], correctAnswerIndex: 1 },
      { questionText: 'What is the capital of Canada?', options: ['Toronto', 'Vancouver', 'Montreal', 'Ottawa'], correctAnswerIndex: 3 },
      { questionText: 'Which strait separates Europe from Africa?', options: ['Bosphorus', 'Gibraltar', 'Malacca', 'Hormuz'], correctAnswerIndex: 1 },
      { questionText: 'What is the longest mountain range on land?', options: ['Rockies', 'Himalayas', 'Andes', 'Alps'], correctAnswerIndex: 2 },
      { questionText: 'Which country has the most natural lakes?', options: ['USA', 'Russia', 'Canada', 'Finland'], correctAnswerIndex: 2 },
    ],
  },
  {
    title: 'Mathematics',
    description: 'Put your math skills to the test with these numerical challenges.',
    questions: [
      { questionText: 'What is the square root of 144?', options: ['10', '11', '12', '13'], correctAnswerIndex: 2 },
      { questionText: 'What is the value of Pi to two decimal places?', options: ['3.12', '3.14', '3.16', '3.18'], correctAnswerIndex: 1 },
      { questionText: 'What is 15% of 200?', options: ['25', '30', '35', '40'], correctAnswerIndex: 1 },
      { questionText: 'How many sides does a dodecagon have?', options: ['10', '11', '12', '14'], correctAnswerIndex: 2 },
      { questionText: 'What is the next prime number after 7?', options: ['9', '10', '11', '13'], correctAnswerIndex: 2 },
      { questionText: 'What is the sum of angles in a triangle?', options: ['90°', '180°', '270°', '360°'], correctAnswerIndex: 1 },
      { questionText: 'What is 2^10?', options: ['512', '1024', '2048', '256'], correctAnswerIndex: 1 },
      { questionText: 'What is the Roman numeral for 50?', options: ['X', 'L', 'C', 'D'], correctAnswerIndex: 1 },
      { questionText: 'What is the area of a circle with radius 7? (use π=22/7)', options: ['144', '154', '164', '174'], correctAnswerIndex: 1 },
      { questionText: 'What is the cube of 3?', options: ['9', '18', '27', '36'], correctAnswerIndex: 2 },
      { questionText: 'How many degrees are in a right angle?', options: ['45', '60', '90', '180'], correctAnswerIndex: 2 },
      { questionText: 'What is the value of 5! (5 factorial)?', options: ['60', '100', '120', '150'], correctAnswerIndex: 2 },
      { questionText: 'What is the mean of 2, 4, 6, 8, 10?', options: ['4', '5', '6', '7'], correctAnswerIndex: 2 },
      { questionText: 'What is the probability of rolling a 6 on a fair die?', options: ['1/3', '1/4', '1/5', '1/6'], correctAnswerIndex: 3 },
      { questionText: 'How many faces does a cube have?', options: ['4', '6', '8', '12'], correctAnswerIndex: 1 },
      { questionText: 'What is the next number: 1, 1, 2, 3, 5, 8, ?', options: ['10', '11', '12', '13'], correctAnswerIndex: 3 },
      { questionText: 'What is 0.5 as a fraction?', options: ['1/4', '1/3', '1/2', '2/3'], correctAnswerIndex: 2 },
      { questionText: 'How many milligrams are in a gram?', options: ['100', '500', '1000', '10'], correctAnswerIndex: 2 },
      { questionText: 'What is the volume of a cube with side length 3?', options: ['9', '18', '27', '36'], correctAnswerIndex: 2 },
      { questionText: 'What is the derivative of x^2?', options: ['x', '2x', 'x^2', '2'], correctAnswerIndex: 1 },
    ],
  },
  {
    title: 'English Literature',
    description: 'From Shakespeare to modern classics, test your literary knowledge.',
    questions: [
      { questionText: 'Who wrote "Pride and Prejudice"?', options: ['Emily Brontë', 'Charlotte Brontë', 'Jane Austen', 'Mary Shelley'], correctAnswerIndex: 2 },
      { questionText: 'Which Shakespeare play features the character Hamlet?', options: ['Macbeth', 'Othello', 'Hamlet', 'King Lear'], correctAnswerIndex: 2 },
      { questionText: 'Who wrote "The Great Gatsby"?', options: ['Ernest Hemingway', 'F. Scott Fitzgerald', 'John Steinbeck', 'William Faulkner'], correctAnswerIndex: 1 },
      { questionText: 'What is the first book of the Harry Potter series?', options: ['Chamber of Secrets', 'Prisoner of Azkaban', 'Philosopher\'s Stone', 'Goblet of Fire'], correctAnswerIndex: 2 },
      { questionText: 'Who wrote "To Kill a Mockingbird"?', options: ['Harper Lee', 'Mark Twain', 'J.D. Salinger', 'Truman Capote'], correctAnswerIndex: 0 },
      { questionText: 'Which novel begins with "Call me Ishmael"?', options: ['Moby-Dick', 'The Old Man and the Sea', 'Treasure Island', '20,000 Leagues Under the Sea'], correctAnswerIndex: 0 },
      { questionText: 'Who wrote "1984"?', options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'Kurt Vonnegut'], correctAnswerIndex: 1 },
      { questionText: 'What is the central theme of "The Catcher in the Rye"?', options: ['Love', 'War', 'Alienation', 'Adventure'], correctAnswerIndex: 2 },
      { questionText: 'Who wrote "The Odyssey"?', options: ['Sophocles', 'Homer', 'Virgil', 'Aristotle'], correctAnswerIndex: 1 },
      { questionText: 'Which poet wrote "The Raven"?', options: ['Emily Dickinson', 'Walt Whitman', 'Edgar Allan Poe', 'Robert Frost'], correctAnswerIndex: 2 },
      { questionText: 'Who wrote "Wuthering Heights"?', options: ['Jane Austen', 'Emily Brontë', 'Charlotte Brontë', 'Anne Brontë'], correctAnswerIndex: 1 },
      { questionText: 'What fantasy series did J.R.R. Tolkien write?', options: ['Chronicles of Narnia', 'Lord of the Rings', 'Harry Potter', 'The Wheel of Time'], correctAnswerIndex: 1 },
      { questionText: 'Who wrote "The Adventures of Huckleberry Finn"?', options: ['Mark Twain', 'Henry James', 'Charles Dickens', 'Nathaniel Hawthorne'], correctAnswerIndex: 0 },
      { questionText: 'Which novel features the character Jay Gatsby?', options: ['Tender is the Night', 'The Great Gatsby', 'This Side of Paradise', 'The Beautiful and Damned'], correctAnswerIndex: 1 },
      { questionText: 'Who wrote "One Hundred Years of Solitude"?', options: ['Pablo Neruda', 'Jorge Luis Borges', 'Gabriel García Márquez', 'Mario Vargas Llosa'], correctAnswerIndex: 2 },
      { questionText: 'What is the fictional land in "The Chronicles of Narnia"?', options: ['Narnia', 'Middle-earth', 'Westeros', 'Wonderland'], correctAnswerIndex: 0 },
      { questionText: 'Who wrote "Frankenstein"?', options: ['Mary Shelley', 'Bram Stoker', 'Robert Louis Stevenson', 'H.G. Wells'], correctAnswerIndex: 0 },
      { questionText: 'Which Dickens novel starts with "It was the best of times"?', options: ['Oliver Twist', 'Great Expectations', 'A Tale of Two Cities', 'David Copperfield'], correctAnswerIndex: 2 },
      { questionText: 'Who wrote "The Sun Also Rises"?', options: ['F. Scott Fitzgerald', 'William Faulkner', 'Ernest Hemingway', 'John Steinbeck'], correctAnswerIndex: 2 },
      { questionText: 'Which play by Arthur Miller is about the Salem witch trials?', options: ['Death of a Salesman', 'The Crucible', 'A View from the Bridge', 'All My Sons'], correctAnswerIndex: 1 },
    ],
  },
  {
    title: 'Technology & Computing',
    description: 'How well do you know the digital world? From programming to gadgets.',
    questions: [
      { questionText: 'Who co-founded Apple Inc.?', options: ['Bill Gates', 'Steve Jobs', 'Mark Zuckerberg', 'Jeff Bezos'], correctAnswerIndex: 1 },
      { questionText: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyper Transfer Markup Language'], correctAnswerIndex: 0 },
      { questionText: 'What programming language is known as the language of the web?', options: ['Python', 'Java', 'C++', 'JavaScript'], correctAnswerIndex: 3 },
      { questionText: 'What year was the first iPhone released?', options: ['2005', '2006', '2007', '2008'], correctAnswerIndex: 2 },
      { questionText: 'What does CPU stand for?', options: ['Central Process Unit', 'Central Processing Unit', 'Computer Personal Unit', 'Core Processing Unit'], correctAnswerIndex: 1 },
      { questionText: 'Who invented the World Wide Web?', options: ['Vint Cerf', 'Tim Berners-Lee', 'Robert Cailliau', 'Marc Andreessen'], correctAnswerIndex: 1 },
      { questionText: 'What is the most popular operating system for desktop computers?', options: ['macOS', 'Linux', 'Windows', 'Chrome OS'], correctAnswerIndex: 2 },
      { questionText: 'What does SQL stand for?', options: ['Simple Query Language', 'Structured Query Language', 'Standard Query Language', 'Sequential Query Language'], correctAnswerIndex: 1 },
      { questionText: 'Which company developed the Android operating system?', options: ['Apple', 'Microsoft', 'Google', 'Samsung'], correctAnswerIndex: 2 },
      { questionText: 'What is the binary representation of the number 5?', options: ['100', '101', '110', '111'], correctAnswerIndex: 1 },
      { questionText: 'What does API stand for?', options: ['Application Programming Interface', 'Application Process Integration', 'Automated Program Interface', 'Advanced Programming Interface'], correctAnswerIndex: 0 },
      { questionText: 'What is the default port for HTTP?', options: ['21', '80', '443', '8080'], correctAnswerIndex: 1 },
      { questionText: 'Which data structure uses LIFO principle?', options: ['Queue', 'Stack', 'Array', 'Linked List'], correctAnswerIndex: 1 },
      { questionText: 'Who is the founder of Microsoft?', options: ['Steve Jobs', 'Bill Gates', 'Paul Allen', 'Mark Zuckerberg'], correctAnswerIndex: 1 },
      { questionText: 'What does DNS stand for?', options: ['Domain Network System', 'Domain Name Service', 'Domain Name System', 'Data Network System'], correctAnswerIndex: 2 },
      { questionText: 'Which language is primarily used for Android app development?', options: ['Swift', 'Kotlin', 'Java', 'C#'], correctAnswerIndex: 1 },
      { questionText: 'What is the smallest unit of digital information?', options: ['Byte', 'Bit', 'Nibble', 'Word'], correctAnswerIndex: 1 },
      { questionText: 'What does CSS stand for?', options: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style Sheets', 'Colorful Style Sheets'], correctAnswerIndex: 1 },
      { questionText: 'Which company created the JavaScript programming language?', options: ['Microsoft', 'Google', 'Netscape', 'Oracle'], correctAnswerIndex: 2 },
      { questionText: 'What does RAM stand for?', options: ['Read Access Memory', 'Random Access Memory', 'Rapid Access Memory', 'Read And Memory'], correctAnswerIndex: 1 },
    ],
  },
  {
    title: 'Sports & Athletics',
    description: 'From the Olympics to the World Cup, test your sports knowledge.',
    questions: [
      { questionText: 'Which country has won the most FIFA World Cups?', options: ['Germany', 'Argentina', 'Brazil', 'Italy'], correctAnswerIndex: 2 },
      { questionText: 'How many players are on a basketball team on the court?', options: ['4', '5', '6', '7'], correctAnswerIndex: 1 },
      { questionText: 'What sport is known as "the beautiful game"?', options: ['Basketball', 'Cricket', 'Football (Soccer)', 'Tennis'], correctAnswerIndex: 2 },
      { questionText: 'In which year were the first modern Olympics held?', options: ['1890', '1896', '1900', '1904'], correctAnswerIndex: 1 },
      { questionText: 'Who holds the record for most Olympic gold medals?', options: ['Usain Bolt', 'Michael Phelps', 'Carl Lewis', 'Larisa Latynina'], correctAnswerIndex: 1 },
      { questionText: 'What is the maximum score in a single frame of bowling?', options: ['20', '30', '40', '50'], correctAnswerIndex: 1 },
      { questionText: 'How long is a marathon in miles?', options: ['24.2', '25.2', '26.2', '27.2'], correctAnswerIndex: 2 },
      { questionText: 'What is the national sport of Canada?', options: ['Ice Hockey', 'Lacrosse', 'Baseball', 'Basketball'], correctAnswerIndex: 1 },
      { questionText: 'Who won the FIFA World Cup in 2018?', options: ['Germany', 'Brazil', 'France', 'Croatia'], correctAnswerIndex: 2 },
      { questionText: 'How many Grand Slam tennis tournaments are there per year?', options: ['2', '3', '4', '5'], correctAnswerIndex: 2 },
      { questionText: 'What sport uses a shuttlecock?', options: ['Badminton', 'Tennis', 'Racquetball', 'Squash'], correctAnswerIndex: 0 },
      { questionText: 'Which country invented cricket?', options: ['Australia', 'India', 'England', 'South Africa'], correctAnswerIndex: 2 },
      { questionText: 'How many holes are in a standard golf course?', options: ['9', '18', '24', '36'], correctAnswerIndex: 1 },
      { questionText: 'Who is the all-time leading scorer in NBA history?', options: ['Kareem Abdul-Jabbar', 'LeBron James', 'Michael Jordan', 'Kobe Bryant'], correctAnswerIndex: 1 },
      { questionText: 'What is the diameter of a basketball hoop in inches?', options: ['16', '18', '20', '22'], correctAnswerIndex: 1 },
      { questionText: 'In which sport do players compete for the Stanley Cup?', options: ['Baseball', 'Basketball', 'Ice Hockey', 'Football'], correctAnswerIndex: 2 },
      { questionText: 'What is the fastest recorded tennis serve speed?', options: ['155 mph', '163.7 mph', '170 mph', '150 mph'], correctAnswerIndex: 1 },
      { questionText: 'How many world championships does Lewis Hamilton have?', options: ['5', '6', '7', '8'], correctAnswerIndex: 2 },
      { questionText: 'What country hosted the 2016 Summer Olympics?', options: ['China', 'UK', 'Brazil', 'Japan'], correctAnswerIndex: 2 },
      { questionText: 'How many players are on a rugby union team?', options: ['11', '13', '15', '17'], correctAnswerIndex: 2 },
    ],
  },
  {
    title: 'Music & Entertainment',
    description: 'From classical composers to modern pop hits, test your music knowledge.',
    questions: [
      { questionText: 'Who is known as the "King of Pop"?', options: ['Prince', 'Michael Jackson', 'Elvis Presley', 'David Bowie'], correctAnswerIndex: 1 },
      { questionText: 'What instrument does Yo-Yo Ma play?', options: ['Violin', 'Piano', 'Cello', 'Viola'], correctAnswerIndex: 2 },
      { questionText: 'Which band released "Abbey Road"?', options: ['The Rolling Stones', 'The Beatles', 'Led Zeppelin', 'Pink Floyd'], correctAnswerIndex: 1 },
      { questionText: 'Who composed "Symphony No. 5"?', options: ['Mozart', 'Bach', 'Beethoven', 'Tchaikovsky'], correctAnswerIndex: 2 },
      { questionText: 'What is the best-selling album of all time?', options: ['Thriller', 'Back in Black', 'The Dark Side of the Moon', 'Hotel California'], correctAnswerIndex: 0 },
      { questionText: 'Which artist sang "Bohemian Rhapsody"?', options: ['Queen', 'Elton John', 'David Bowie', 'Freddie Mercury'], correctAnswerIndex: 0 },
      { questionText: 'How many strings does a standard guitar have?', options: ['4', '5', '6', '7'], correctAnswerIndex: 2 },
      { questionText: 'Who is the best-selling female artist of all time?', options: ['Madonna', 'Whitney Houston', 'Mariah Carey', 'Taylor Swift'], correctAnswerIndex: 0 },
      { questionText: 'Which genre of music originated in New Orleans?', options: ['Blues', 'Rock and Roll', 'Jazz', 'Country'], correctAnswerIndex: 2 },
      { questionText: 'Who composed "The Four Seasons"?', options: ['Vivaldi', 'Bach', 'Handel', 'Mozart'], correctAnswerIndex: 0 },
      { questionText: 'What instrument has 88 keys?', options: ['Piano', 'Organ', 'Harpsichord', 'Accordion'], correctAnswerIndex: 0 },
      { questionText: 'Which band performed "Stairway to Heaven"?', options: ['The Who', 'Led Zeppelin', 'Deep Purple', 'Black Sabbath'], correctAnswerIndex: 1 },
      { questionText: 'Who is the most streamed artist on Spotify?', options: ['Drake', 'Ed Sheeran', 'Bad Bunny', 'Taylor Swift'], correctAnswerIndex: 3 },
      { questionText: 'What year was the first Grammy Awards ceremony?', options: ['1957', '1958', '1959', '1960'], correctAnswerIndex: 2 },
      { questionText: 'Which musical instrument is also a vegetable?', options: ['Tomato', 'Cucumber', 'Zucchini', 'Pepper'], correctAnswerIndex: 2 },
      { questionText: 'Who wrote the musical "Hamilton"?', options: ['Stephen Sondheim', 'Lin-Manuel Miranda', 'Andrew Lloyd Webber', 'Tim Rice'], correctAnswerIndex: 1 },
      { questionText: 'What is the highest female singing voice?', options: ['Alto', 'Mezzo-soprano', 'Soprano', 'Treble'], correctAnswerIndex: 2 },
      { questionText: 'Which band has the most number-one hits on Billboard?', options: ['The Beatles', 'The Rolling Stones', 'The Beach Boys', 'The Supremes'], correctAnswerIndex: 0 },
      { questionText: 'Who is the "Queen of Soul"?', options: ['Aretha Franklin', 'Etta James', 'Tina Turner', 'Diana Ross'], correctAnswerIndex: 0 },
      { questionText: 'What tempo marking means "very fast"?', options: ['Andante', 'Allegro', 'Presto', 'Largo'], correctAnswerIndex: 2 },
    ],
  },
  {
    title: 'Movies & Cinema',
    description: 'From classic films to blockbusters, test your movie knowledge.',
    questions: [
      { questionText: 'Which film won the first Academy Award for Best Picture?', options: ['Wings', 'Sunrise', 'The Jazz Singer', 'Metropolis'], correctAnswerIndex: 0 },
      { questionText: 'Who directed "Pulp Fiction"?', options: ['Martin Scorsese', 'Quentin Tarantino', 'Steven Spielberg', 'Francis Ford Coppola'], correctAnswerIndex: 1 },
      { questionText: 'What is the highest-grossing film of all time?', options: ['Avengers: Endgame', 'Titanic', 'Avatar', 'Star Wars: The Force Awakens'], correctAnswerIndex: 2 },
      { questionText: 'Who played the Joker in "The Dark Knight"?', options: ['Jack Nicholson', 'Jared Leto', 'Heath Ledger', 'Joaquin Phoenix'], correctAnswerIndex: 2 },
      { questionText: 'Which animated film features the song "Let It Go"?', options: ['Moana', 'Frozen', 'Tangled', 'The Little Mermaid'], correctAnswerIndex: 1 },
      { questionText: 'Who directed "Schindler\'s List"?', options: ['Steven Spielberg', 'Roman Polanski', 'Clint Eastwood', 'Ridley Scott'], correctAnswerIndex: 0 },
      { questionText: 'What year was the first "Star Wars" film released?', options: ['1975', '1976', '1977', '1978'], correctAnswerIndex: 2 },
      { questionText: 'Which actor has played James Bond the most times?', options: ['Sean Connery', 'Roger Moore', 'Pierce Brosnan', 'Daniel Craig'], correctAnswerIndex: 1 },
      { questionText: 'Who directed "Inception"?', options: ['James Cameron', 'Christopher Nolan', 'David Fincher', 'Ridley Scott'], correctAnswerIndex: 1 },
      { questionText: 'What is the highest-grossing animated film?', options: ['Frozen II', 'The Lion King', 'Frozen', 'Incredibles 2'], correctAnswerIndex: 0 },
      { questionText: 'Which film won Best Picture in 2020?', options: ['1917', 'Parasite', 'Joker', 'Once Upon a Time in Hollywood'], correctAnswerIndex: 1 },
      { questionText: 'Who starred as Rocky Balboa?', options: ['Arnold Schwarzenegger', 'Sylvester Stallone', 'Bruce Willis', 'Jean-Claude Van Damme'], correctAnswerIndex: 1 },
      { questionText: 'What was the first feature-length animated film?', options: ['Pinocchio', 'Snow White', 'Fantasia', 'Bambi'], correctAnswerIndex: 1 },
      { questionText: 'Who directed "The Godfather"?', options: ['Francis Ford Coppola', 'Martin Scorsese', 'Brian De Palma', 'Sergio Leone'], correctAnswerIndex: 0 },
      { questionText: 'Which movie features the character "Hannibal Lecter"?', options: ['Seven', 'The Silence of the Lambs', 'Zodiac', 'Prisoners'], correctAnswerIndex: 1 },
      { questionText: 'What is the longest-running film franchise?', options: ['James Bond', 'Star Wars', 'Marvel Cinematic Universe', 'Godzilla'], correctAnswerIndex: 0 },
      { questionText: 'Who directed "Jurassic Park"?', options: ['Steven Spielberg', 'James Cameron', 'George Lucas', 'Ridley Scott'], correctAnswerIndex: 0 },
      { questionText: 'Which actress has won the most Oscars?', options: ['Meryl Streep', 'Katharine Hepburn', 'Audrey Hepburn', 'Bette Davis'], correctAnswerIndex: 1 },
      { questionText: 'What 1994 film starred Tom Hanks as Forrest?', options: ['Philadelphia', 'Apollo 13', 'Forrest Gump', 'The Green Mile'], correctAnswerIndex: 2 },
      { questionText: 'Which superhero film has the highest box office?', options: ['Avengers: Endgame', 'Spider-Man: No Way Home', 'Black Panther', 'Avengers: Infinity War'], correctAnswerIndex: 0 },
    ],
  },
];

async function seed() {
  const client = await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  const db = mongoose.connection.db;

  // Clear existing data
  await db.collection('users').deleteMany({});
  await db.collection('quizzes').deleteMany({});
  await db.collection('submissions').deleteMany({});
  console.log('Cleared existing data');

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const teacherResult = await db.collection('users').insertOne({
    name: 'Demo Teacher',
    email: 'teacher@quizhub.com',
    password: hashedPassword,
    role: 'teacher',
    createdAt: new Date(),
  });
  const teacherId = teacherResult.insertedId.toString();
  console.log(`Created: teacher@quizhub.com (teacher)`);

  await db.collection('users').insertOne({
    name: 'Demo Student',
    email: 'student@quizhub.com',
    password: hashedPassword,
    role: 'student',
    createdAt: new Date(),
  });
  console.log(`Created: student@quizhub.com (student)`);

  // Create 10 quizzes
  for (const quiz of quizzes) {
    const questions = quiz.questions.map((q) => ({
      questionText: q.questionText,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
    }));

    await db.collection('quizzes').insertOne({
      title: quiz.title,
      description: quiz.description,
      questions,
      timePerQuestion: 30,
      createdBy: 'teacher@quizhub.com',
      createdById: teacherId,
      status: 'published',
      createdAt: new Date(),
    });
    console.log(`Created quiz: "${quiz.title}" (20 questions)`);
  }

  console.log('\n--- Seed Complete ---');
  console.log('Teacher: teacher@quizhub.com / password123');
  console.log('Student: student@quizhub.com / password123');
  console.log(`Quizzes created: ${quizzes.length} (${quizzes.length * 20} total questions)`);

  await client.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
