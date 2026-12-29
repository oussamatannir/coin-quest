# Guide

A walk through all eleven sections, for a first visit. Open https://coin-quest-math.vercel.app/ and follow along. It needs no account and no knowledge of partitions.

One gold button glows at a time: it is the next thing to press. **Next** and **Back** at the bottom move between sections, and the menu opens any of them.

1. [Choose a mathematician](#1-choose-a-mathematician)
2. [Play a level](#2-play-a-level)
3. [Race the rivals](#3-race-the-rivals)
4. [See the same puzzle in real life](#4-see-the-same-puzzle-in-real-life)
5. [Fill the perfect purse](#5-fill-the-perfect-purse)
6. [Fill Bellman's table](#6-fill-bellmans-table)
7. [Turn a proof](#7-turn-a-proof)
8. [Meet the mathematicians](#8-meet-the-mathematicians)
9. [Try the discoveries](#9-try-the-discoveries)
10. [Read about Dr. Nasser](#10-read-about-dr-nasser)
11. [Check the sources](#11-check-the-sources)

## 1. Choose a mathematician

![The opening screen with nine portraits and a large Play button](images/start.jpg)

Pick one of nine guides, then press **Play with** and their name. Your guide moves along the track as you play, gives hints and comments on each race. You can change guide at any time.

## 2. Play a level

![Forty cents to fill: rods of 25 and 10 are in the tray and 5 is still empty](images/play.jpg)

The first level asks for exactly 40 cents. Press a coin and it lands in the tray as a rod as long as its value. Coins that no longer fit turn pale. If you press one anyway, the game shows how far it overshoots and puts it back.

| To | Press |
| --- | --- |
| Add a coin | The coin, or its number on the keyboard: `1` for the first |
| Take one back | **Undo**, or `Backspace` |
| Empty the tray | **Start over** |
| Get help | **Ask for a hint**. The third press names a coin |

![The level solved with 25, 10 and 5, three gold stars and the matching formula](images/win.jpg)

Fill the tray exactly and you earn stars:

| Stars | Coins used |
| --- | --- |
| 3 | The fewest possible |
| 2 | One or two more than that |
| 1 | More than that |

The formula on the right is the same puzzle in Euler's language. Its answer, 31, is the number of different ways to make 40 cents.

### Find every way

![The Ways tab with 5 of 31 rows filled in](images/ways.jpg)

Open the **Ways** tab. Each new combination you find fills a row of the wall. Order does not matter: 25 + 10 + 5 and 5 + 10 + 25 are one way. **Show every way** fills in the rest in faded colours, which do not count as found.

### The eight levels

| Level | Pieces | Target | Ways | Fewest |
| --- | --- | --- | --- | --- |
| 1. The vending machine | 1, 5, 10, 25 | 40 | 31 | 3 |
| 2. The greedy trap | 1, 3, 4 | 6 | 4 | 2 |
| 3. Pack exactly ten | 2, 3, 5 | 10 | 4 | 2 |
| 4. The post office | 1, 7, 10 | 14 | 4 | 2 |
| 5. Cloud servers | 2, 4, 8 | 14 | 6 | 3 |
| 6. Wedding seating | 4, 6, 10 | 28 | 6 | 4 |
| 7. The pharmacy | 5, 10, 20 | 35 | 6 | 3 |
| 8. Pólya's dollar | 1, 5, 10, 25, 50 | 100 | 292 | 2 |

### Make your own puzzle

![The form for your own puzzle: coins 3, 5 and 8 with a target of 30](images/own-puzzle.jpg)

Press **Your own puzzle** at the end of the level list. Type two to five coins and a target. The line below says how many ways there are, or why the puzzle cannot be used. **Play it** starts it, and **Copy link** gives you an address to send to a friend.

## 3. Race the rivals

![Four lanes, a podium and a race report on the greedy trap](images/rivals.jpg)

Four rivals play the level you are on, each with one habit:

| Rival | Habit |
| --- | --- |
| Greedy cashier | Always takes the biggest one that fits |
| The rookie | Picks at random and never looks ahead |
| The penny counter | Uses only the smallest one |
| Bellman's plan | Checks every smaller amount first |

Try level 2, *The greedy trap*. Greedy pays 6 as 4 + 1 + 1, although 3 + 3 is shorter. On level 6 it gets stuck completely. Only Bellman's plan finds the minimum every time.

## 4. See the same puzzle in real life

![Warehouse packing: bundles of 2, 3 and 5 for an order of 10, with the best plan 5 + 5](images/real-life.jpg)

The eight levels are one kind of problem in different clothes: money, boxes, stamps, servers, tables, tablets. Pick one to see its numbers, its best plan, and whether taking the biggest first works. **Play this puzzle** opens the level.

## 5. Fill the perfect purse

![A purse of 4, 2 and 1, with every amount from 1 to 7 payable in one way](images/purse.jpg)

Choose coins that add up to the total, so that every smaller amount can be paid in exactly one way. The boxes show how many ways each amount has: you want a 1 in all of them. Press a coin in the purse to take it out.

A total of 5 has 3 perfect purses, 7 has 4, and 11 and 15 have 8 each. When you have them all, the page explains the pattern behind them.

## 6. Fill Bellman's table

![The finished table for coins 1, 2 and 5 up to 10, with the answer 10 in gold](images/table.jpg)

This is how a computer counts the ways without listing them. Press **Fill the table** to watch it run, or **One step** to go one cell at a time. For each cell, your guide says which two earlier cells it adds together. The last cell, in gold, is the answer.

Type your own coins and a target up to 30, and use the slider to change the speed.

## 7. Turn a proof

![The diagram of 4 + 2 turned into 2 + 2 + 1 + 1](images/proof.jpg)

Each card is a partition drawn as rows of dots. Pick a card and press **Turn the diagram**. Rows become columns, and a card from the left turns into a card on the right. **Match all pairs** numbers every pair, which shows that both sides have the same count.

Change *n* and *m* to see that it always works.

## 8. Meet the mathematicians

![The biography of Ramanujan, with his portrait and sources](images/mathematicians.jpg)

Eleven short biographies, from Leibniz to Ken Ono. Each ends with that person's part in the story of partitions and links to its sources. **Try the discovery** opens the matching model in the next section.

## 9. Try the discoveries

![Euler's product after forty factors, with only eleven terms left](images/discoveries.jpg)

| Year | Who | What you can try |
| --- | --- | --- |
| 1674 | Leibniz and Bernoulli | See every partition of a number up to 8 |
| 1748 | Euler | Multiply the factors and watch the terms cancel |
| 1918 | Hardy and Ramanujan | Compare their formula with the exact values up to 200 |
| 1919 | MacMahon and Ramanujan | Fill MacMahon's table and light up Ramanujan's patterns |
| 1952 | Bellman | Compare listing every plan with filling a table |
| 1956 | Pólya | Add one coin at a time until a dollar has 292 ways |
| 1994 | Kozen and Zaks | Find where "biggest first" fails for a set of coins |
| 2011 | Ono | See exact partition numbers for any *n* up to 2000 |

## 10. Read about Dr. Nasser

![The profile of Dr. Mohamad N. Nasser with links to his academic pages](images/dr-nasser.jpg)

The profile of the professor who asked for the site, with his publications and links to his academic pages.

## 11. Check the sources

The last section lists the eight papers behind the mathematics, the source of each portrait, and which lines were written for the game.

## On a phone

![Four phone screens: choosing a guide, a solved level, the proof and a biography](images/phone.jpg)

Everything works by touch. Sections are under **Menu**.

## Good to know

- Stars and found ways are saved in your browser only. **Clear progress**, at the bottom of the **Ways** tab, deletes them.
- **Pause motion** in the menu stops all movement. If your device asks for reduced motion, the site starts that way.
- Every section has its own address, such as `#table` or `#minds/euler`, so you can bookmark or share it.
