import type { Example } from "../atlas/types";

/** Audio slots are tied to the original data order, including on shared IELTS cards. */
export function displayExamples(examples: Example[]) {
  return examples
    .map((example, index) => ({ example, index }))
    .sort(
      (a, b) =>
        Number(b.example.context === "gre") -
        Number(a.example.context === "gre"),
    );
}
