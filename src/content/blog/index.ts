import type { Post } from "./types";
import { post as fakeCards } from "./fake-cards";
import { post as sixSetsIn } from "./six-sets-in";
import { post as banList } from "./ban-list";
import { post as rarities } from "./rarities";
import { post as whereToBuy } from "./where-to-buy";
import { post as boxOrSingles } from "./box-or-singles";
import { post as giftGuide } from "./gift-guide";
import { post as blackFriday } from "./black-friday";
import { post as blazingFist } from "./blazing-fist-preorder";
import { post as gd07List } from "./blazing-fist-card-list";
import { post as gd06VsGd05 } from "./gd06-vs-gd05-box";
import { post as grades } from "./gunpla-grades";
import { post as deckBuild } from "./deck-build-box-vs-box";
import { post as releaseDates2027 } from "./release-dates-2027";
import { post as xarxZero } from "./xarx-zero";

import { post as msrpGuide } from "./msrp";
export const POSTS: Post[] = [msrpGuide, gd07List, xarxZero, releaseDates2027, deckBuild, grades, blazingFist, gd06VsGd05, blackFriday, fakeCards, sixSetsIn, giftGuide, banList, rarities, whereToBuy, boxOrSingles];
// Retired 2026-12-18 (sealed only): the six set-chase posts, the most expensive cards, colours by price and the GD06 card
// list were card price tables; their URLs 301 to the set or /sealed (next.config.js RETIRED).
