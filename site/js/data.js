/* Coin Quest: content. Historical statements follow the references listed at the foot of the page. */
(function () {
  'use strict';
  const M = 'https://mathshistory.st-andrews.ac.uk/Biographies/';
  CQ.LEVELS = [
    { id: 'vend', kind: 'coin', title: 'The vending machine', goal: 'Make 40 cents', story: 'You paid too much. The machine owes you 40 cents in US coins.', coins: [1, 5, 10, 25], T: 40, unit: '¢', app: 'Money and cashiers', labels: ['Coins', 'Change owed'], done: 'Change complete' },
    { id: 'trap', kind: 'coin', title: 'The greedy trap', goal: 'Make 6', story: 'The coins are 1, 3 and 4. A cashier who always takes the biggest coin first goes wrong here (Kozen and Zaks, 1994).', coins: [1, 3, 4], T: 6, unit: '', app: 'Why greedy fails', labels: ['Coins', 'Amount'], done: 'Change complete' },
    { id: 'ware', kind: 'box', hues: [7, 5, 3], title: 'Pack exactly ten', goal: 'Pack exactly 10', story: 'A warehouse ships bundles of 2, 3 and 5 units. Fill an order of exactly 10 units.', coins: [2, 3, 5], T: 10, unit: '', app: 'Warehouse packing', labels: ['Bundle sizes', 'Order size'], done: 'Shipped' },
    { id: 'stamp', kind: 'stamp', hues: [3, 5, 4], title: 'The post office', goal: 'Pay 14 in postage', story: 'Stamps come in 1, 7 and 10. Use as few stamps as you can.', coins: [1, 7, 10], T: 14, unit: '', app: 'Postage stamps', labels: ['Stamp values', 'Postage due'], done: 'Posted' },
    { id: 'cloud', kind: 'server', hues: [2, 5, 4], title: 'Cloud servers', goal: 'Rent 14 processors', story: 'Your application needs exactly 14 processors. The cloud rents machines with 2, 4 or 8.', coins: [2, 4, 8], T: 14, unit: '', app: 'Cloud machine sizes', labels: ['Machine sizes', 'Processors needed'], done: 'Deployed' },
    { id: 'event', kind: 'table', hues: [4, 6, 3], title: 'Wedding seating', goal: 'Seat 28 guests', story: 'Tables seat 4, 6 or 10, and every seat must be filled.', coins: [4, 6, 10], T: 28, unit: '', app: 'Event tables', labels: ['Table sizes', 'Guests'], done: 'All seated' },
    { id: 'batch', kind: 'pill', hues: [5, 2, 6], title: 'The pharmacy', goal: 'Prepare 35 mg', story: 'A dose of 35 mg, using tablets of 5, 10 and 20 mg.', coins: [5, 10, 20], T: 35, unit: ' mg', app: 'Doses and batches', labels: ['Tablet strengths', 'Dose (mg)'], done: 'Dose ready' },
    { id: 'dollar', kind: 'coin', title: 'Pólya’s dollar', goal: 'Change a dollar', story: 'Make 100 cents with 1, 5, 10, 25 and 50. There are 292 ways. Can you find the shortest?', coins: [1, 5, 10, 25, 50], T: 100, unit: '¢', app: 'The famous dollar', labels: ['US coins', 'One dollar'], done: 'Change complete' }
  ];
  /* what one piece is called in each setting */
  CQ.NOUN = { coin: 'coin', box: 'bundle', stamp: 'stamp', server: 'machine', table: 'table', pill: 'tablet', plain: 'coin' };
  /* the coins that circle each portrait: numbers from that person's part of the story */
  CQ.ORBIT = {
    nasser: ['5', '10', '25'], euler: ['1', '2', '5'], ramanujan: ['5', '7', '11'], leibniz: ['3', '5', '7'], polya: ['10', '25', '50'], hardy: ['π', 'e', '√3'],
    macmahon: ['4', '2', '1'], jbernoulli: ['1', '2', '3'], ono: ['p', 'n', '24'], bellman: ['1', '2', '5'], kozen: ['1', '3', '4'], zaks: ['1', '3', '4']
  };
  CQ.GUIDES = [
    { id: 'nasser', name: 'Dr. Mohamad N. Nasser', short: 'Dr. Nasser', yr: 'MATH 456', q: 'You are scientists, figure it out!', real: true },
    { id: 'euler', name: 'Leonhard Euler', short: 'Euler', yr: '1707–1783', q: 'Multiply the series, then read the coefficient. That is the whole method.' },
    { id: 'ramanujan', name: 'Srinivasa Ramanujan', short: 'Ramanujan', yr: '1887–1920', q: 'p(5n+4) is always divisible by 5. Let us see what coins can do.' },
    { id: 'leibniz', name: 'Gottfried Wilhelm Leibniz', short: 'Leibniz', yr: '1646–1716', q: 'I counted 3, 5, 7 and 11 by hand. Surely you can count change.' },
    { id: 'polya', name: 'George Pólya', short: 'Pólya', yr: '1887–1985', q: 'A dollar has 292 answers. Solve it one factor at a time.' },
    { id: 'hardy', name: 'G. H. Hardy', short: 'Hardy', yr: '1877–1947', q: 'The counts grow quickly. Counting by hand will not last.' },
    { id: 'macmahon', name: 'Percy MacMahon', short: 'MacMahon', yr: '1854–1929', q: 'I computed p(n) up to 200 by hand. Your coins are easy.' },
    { id: 'jbernoulli', name: 'Johann Bernoulli', short: 'Bernoulli', yr: '1667–1748', q: 'Leibniz wrote to me about partitions in 1699. Now I ask you.' },
    { id: 'ono', name: 'Ken Ono', short: 'Ono', yr: 'born 1968', q: 'In 2011 we found a finite formula for p(n). The questions never end.' }
  ];
  CQ.face = id => `img/people/${id}-face.webp`;

  /* short biographies. Sources: MacTutor History of Mathematics (University of St Andrews) unless another link is given */
  CQ.PEOPLE = {
    leibniz: { name: 'Gottfried Wilhelm Leibniz', life: 'Born 1 July 1646, Leipzig. Died 14 November 1716, Hanover.', img: 1, lab: 'leibniz',
      bio: ['Leibniz entered the University of Leipzig at fourteen and took a doctorate in law at Altdorf in 1667. From 1676 he served the court of Hanover as librarian and councillor, and did his mathematics alongside that work.', 'He developed the notation still used for calculus, including the ∫ sign, first written in a manuscript of 1675. He also worked out binary arithmetic, and in 1700 became the first president of the academy of sciences in Berlin.'],
      part: 'In a manuscript of 1674 he counted the partitions of 3, 4, 5 and 6 and found 3, 5, 7 and 11. He called them “divulsions”.', src: [['MacTutor biography', M + 'Leibniz/'], ['Knobloch, 1974', 'https://doi.org/10.1016/0315-0860(74)90032-9']] },
    jbernoulli: { name: 'Johann Bernoulli', life: 'Born 27 July 1667, Basel. Died 1 January 1748, Basel.', img: 1, lab: 'leibniz',
      bio: ['Bernoulli studied medicine at the University of Basel while learning mathematics with his elder brother Jacob. He held the chair of mathematics at Groningen from 1695, and later succeeded his brother in Basel.', 'In 1696 he set the brachistochrone problem: along which curve does a body slide from one point to another in the least time? The first calculus textbook, published by the Marquis de l’Hôpital in the same year, was based on his lessons.'],
      part: 'His exchange of letters with Leibniz was among the largest either man conducted. In a letter of 1699 Leibniz asked him about the number of partitions.', src: [['MacTutor biography', M + 'Bernoulli_Johann/'], ['Knobloch, 1974', 'https://doi.org/10.1016/0315-0860(74)90032-9']] },
    euler: { name: 'Leonhard Euler', life: 'Born 15 April 1707, Basel. Died 18 September 1783, St Petersburg.', img: 1, lab: 'euler',
      bio: ['Euler entered the University of Basel at fourteen. He spent his career at the academies of St Petersburg and Berlin, holding the senior chair of mathematics in St Petersburg from 1733 and directing mathematics in Berlin from 1744.', 'In 1735 he solved the Basel problem, showing that 1 + 1/4 + 1/9 + 1/16 + … equals π²/6. He became almost entirely blind soon after 1766, and still produced nearly half of his work after that date.'],
      part: 'A letter from Philippe Naudé in 1740 led him to generating functions for partitions. His Introductio of 1748 gives the product formula on which this whole site rests.', src: [['MacTutor biography', M + 'Euler/'], ['Andrews, 2007', 'https://doi.org/10.1090/S0273-0979-07-01180-9']] },
    hardy: { name: 'Godfrey Harold Hardy', life: 'Born 7 February 1877, Cranleigh. Died 1 December 1947, Cambridge.', img: 1, lab: 'hardy',
      bio: ['Hardy became a fellow of Trinity College, Cambridge, in 1900. He was Savilian Professor of Geometry at Oxford from 1919 and Sadleirian Professor at Cambridge from 1931. His partnership with J. E. Littlewood lasted 35 years.', 'His textbook A Course of Pure Mathematics appeared in 1908 and A Mathematician’s Apology in 1940. The Royal Society awarded him the Copley Medal in 1947.'],
      part: 'With Ramanujan he published the 1918 paper that gives the size of p(n) for large n, and a series that comes close enough to round to the exact value.', src: [['MacTutor biography', M + 'Hardy/'], ['Hardy and Ramanujan, 1918', 'https://doi.org/10.1112/plms/s2-17.1.75']] },
    ramanujan: { name: 'Srinivasa Ramanujan', life: 'Born 22 December 1887, Erode. Died 26 April 1920, Kumbakonam.', img: 1, lab: 'macmahon',
      bio: ['Largely self-taught, Ramanujan was working as a clerk at the Madras Port Trust when he wrote to Hardy in January 1913. He reached England in April 1914 and moved into Trinity College, Cambridge.', 'Cambridge gave him a degree by research in 1916. In 1918 he was elected a Fellow of the Royal Society and then a Fellow of Trinity College. He returned to India in 1919 and died the following year, aged 32.'],
      part: 'Studying MacMahon’s table of values, he noticed that p(4), p(9), p(14) and so on are all divisible by 5, and proved it together with similar patterns for 7 and 11.', src: [['MacTutor biography', M + 'Ramanujan/'], ['Hardy and Ramanujan, 1918', 'https://doi.org/10.1112/plms/s2-17.1.75']] },
    macmahon: { name: 'Percy Alexander MacMahon', life: 'Born 26 September 1854, Sliema, Malta. Died 25 December 1929, Bognor Regis.', img: 1, lab: 'macmahon',
      bio: ['MacMahon was an artillery officer who served in India and reached the rank of captain. He taught mathematics at the Royal Military Academy, retired from the army in 1898, and was later Deputy Warden of the Standards at the Board of Trade.', 'He was president of the London Mathematical Society from 1894 to 1896 and received the Royal, Sylvester and De Morgan medals. His Combinatory Analysis appeared in two volumes in 1915 and 1916.'],
      part: 'He computed p(n) by hand for every n up to 200. Hardy and Ramanujan used his table to test their formula, and Ramanujan found his divisibility patterns in it.', src: [['MacTutor biography', M + 'MacMahon/']] },
    bellman: { name: 'Richard Bellman', life: 'Born 26 August 1920, New York. Died 19 March 1984, Los Angeles.', lab: 'bellman', mono: 'RB',
      bio: ['Bellman studied at Brooklyn College and the University of Wisconsin and took his doctorate at Princeton. He worked at the RAND Corporation, and from 1965 was professor of mathematics, electrical engineering and medicine at the University of Southern California.', 'A bibliography of 1986 lists 621 papers and 41 books under his name. He received the first Norbert Wiener Prize in Applied Mathematics in 1970 and the IEEE Medal of Honor in 1979.'],
      part: 'He created dynamic programming: solve each small problem once, store the answer, and reuse it. He did not invent the coin-change problem, but his method is how computers solve it.', src: [['MacTutor biography', M + 'Bellman/'], ['Bellman, 1952', 'https://doi.org/10.1073/pnas.38.8.716']] },
    polya: { name: 'George Pólya', life: 'Born 13 December 1887, Budapest. Died 7 September 1985, Palo Alto.', img: 1, lab: 'polya',
      bio: ['Pólya began with law, moved to languages and literature, and then to mathematics, in which he took his doctorate at Budapest. He taught at ETH Zurich from 1914, became full professor there in 1928, and later taught at Stanford.', 'His enumeration theorem of 1937 counts arrangements that differ only by symmetry. His book on problem solving, How to Solve It, has sold more than a million copies in English.'],
      part: 'In “On picture-writing” (1956) he showed that changing a dollar is Euler’s product with five factors, one for each coin. The answer is 292.', src: [['MacTutor biography', M + 'Polya/'], ['Pólya, 1956', 'https://doi.org/10.2307/2309555']] },
    kozen: { name: 'Dexter Kozen', life: 'American computer scientist, professor emeritus at Cornell University.', lab: 'kozen', mono: 'DK',
      bio: ['Kozen studied mathematics at Dartmouth College and took his doctorate in computer science at Cornell in 1977 under Juris Hartmanis. He is known for work on dynamic logic, automata theory and Kleene algebra with tests.', 'His textbooks include The Design and Analysis of Algorithms and Automata and Computability. He shared the Alonzo Church Award in 2022.'],
      part: 'With Shmuel Zaks he proved in 1994 how far one has to search to find out whether “biggest coin first” is safe for a given set of coins.', src: [['Wikipedia', 'https://en.wikipedia.org/wiki/Dexter_Kozen'], ['Kozen and Zaks, 1994', 'https://doi.org/10.1016/0304-3975(94)90134-1']] },
    zaks: { name: 'Shmuel Zaks', life: 'Computer scientist, professor at the Technion.', lab: 'kozen', mono: 'SZ',
      bio: ['Zaks studied at the Technion and took his doctorate at the University of Illinois at Urbana-Champaign in 1979 under Chung Laung Liu. His research is in distributed computing and computer networks.', 'In 2017 he received the Prize for Innovation in Distributed Computing.'],
      part: 'With Dexter Kozen he proved the 1994 theorem on when “biggest coin first” can fail.', src: [['Wikipedia', 'https://en.wikipedia.org/wiki/Shmuel_Zaks'], ['Kozen and Zaks, 1994', 'https://doi.org/10.1016/0304-3975(94)90134-1']] },
    ono: { name: 'Ken Ono', life: 'Born 20 March 1968, Philadelphia.', img: 1, lab: 'ono',
      bio: ['Ono studied at the University of Chicago and took his doctorate at UCLA in 1993 under Basil Gordon. He has held professorships at Wisconsin, Emory and the University of Virginia.', 'His honours include a Presidential Early Career Award in 2000 and a Guggenheim Fellowship in 2003. He was associate producer and mathematical consultant for the film The Man Who Knew Infinity, on the life of Ramanujan.'],
      part: 'In 2000 he extended Ramanujan’s divisibility patterns to every prime greater than 3. In 2011 he and Jan Bruinier announced a formula for p(n) as a finite sum of algebraic numbers.', src: [['Wikipedia', 'https://en.wikipedia.org/wiki/Ken_Ono'], ['Bruinier and Ono, 2013', 'https://doi.org/10.1016/j.aim.2013.05.028']] }
  };
})();
