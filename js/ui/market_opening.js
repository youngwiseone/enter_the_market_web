// Chapter one uses the same manual advance and skip controls as its replay.
export function playOpening(first,playChapter,deps,finish) {
  if (first) playChapter(1,deps,finish);
}
