"""
============================================================
  ELIZA – DOCTOR Script (Python Implementation)
  Based on Joseph Weizenbaum's original 1966 program
  Published in: Communications of the ACM, Vol. 9, No. 1
============================================================

  Algorithm overview
  ------------------
  1. Read user input and convert to lower-case.
  2. Scan the input against an ordered list of keyword patterns.
     Each keyword has a priority weight; the highest-priority
     match wins.
  3. Inside the winning keyword's rule-set, try each decomposition
     pattern (a regex) in order until one matches.
  4. Choose a reassembly template from the matched rule (cycling
     through alternatives so responses do not repeat).
  5. Substitute captured groups into the template, first running
     the REFLECT table over them to flip personal pronouns.
  6. Print the response and loop.

  Memory stack
  ------------
  When no keyword is matched, ELIZA uses a small "memory" of
  previous statements so it can say something like
  "Earlier you mentioned that your mother …".  If memory is
  also empty the program falls back to a generic remark.
"""

import re
import random


# ============================================================
#  SECTION 1 – REFLECTION TABLE
#  Maps first-person words to second-person equivalents and
#  vice-versa so that captured fragments sound natural when
#  echoed back.
#
#  Example:  "I am worried about my mother"
#    captured group → "I am worried about my mother"
#    after reflect  → "you are worried about your mother"
# ============================================================

REFLECTIONS = {
    # --- subject pronouns ---
    "i am"        : "you are",
    "i was"       : "you were",
    "i"           : "you",
    "i'm"         : "you are",
    "i'd"         : "you would",
    "i've"        : "you have",
    "i'll"        : "you will",

    # --- object / possessive ---
    "me"          : "you",
    "my"          : "your",
    "mine"        : "yours",
    "myself"      : "yourself",

    # --- second→first (so symmetric echoing works) ---
    "you are"     : "I am",
    "you were"    : "I was",
    "you"         : "me",
    "you've"      : "I have",
    "you'll"      : "I will",
    "you'd"       : "I would",
    "your"        : "my",
    "yours"       : "mine",
    "yourself"    : "myself",

    # --- verb forms ---
    "am"          : "are",
    "are"         : "am",
    "was"         : "were",
    "were"        : "was",
}


def reflect(fragment: str) -> str:
    """
    Apply the reflection table to a captured text fragment.

    We sort replacement keys by descending length so that
    multi-word tokens like "i am" are substituted before
    the shorter "i" would consume part of them.

    Parameters
    ----------
    fragment : str
        A piece of the user's sentence (already lower-cased).

    Returns
    -------
    str
        The fragment with pronouns and verb forms swapped.
    """
    # Tokenise on word boundaries so we never mutate substrings
    # that happen to contain a key (e.g. "myself" ≠ "my" + "self").
    tokens = fragment.lower().split()
    result = []
    i = 0
    while i < len(tokens):
        # Try longest possible match first (up to 2-word phrases)
        matched = False
        for length in (2, 1):
            chunk = " ".join(tokens[i : i + length])
            if chunk in REFLECTIONS:
                result.append(REFLECTIONS[chunk])
                i += length
                matched = True
                break
        if not matched:
            result.append(tokens[i])
            i += 1
    return " ".join(result)


# ============================================================
#  SECTION 2 – KEYWORD / PATTERN DICTIONARY  (the "script")
#
#  Structure of each entry
#  -----------------------
#  (keyword_regex, priority, decomposition_rules)
#
#  decomposition_rules is a list of:
#      (pattern_regex, [response_template, ...])
#
#  Inside a response template:
#      {0}, {1}, … are replaced by reflected regex groups.
#
#  Priority: higher number → matched first.
#  Wildcards in patterns:  (.*)  captures any text.
# ============================================================

# Each rule tuple: (keyword_regex, priority, decomp_rules)
# Each decomp rule:  (pattern, [reassembly_templates])

RULES = [

    # --------------------------------------------------------
    #  Catch "I need …"
    # --------------------------------------------------------
    (r"\bneed\b", 6, [
        (r".*i need (.*)",
         [
             "Why do you need {0}?",
             "Would it really help you if you got {0}?",
             "Are you sure you need {0}?",
             "What would it mean to you if you had {0}?",
         ]),
        (r".*",
         [
             "Why do you say you need that?",
             "Could there be something else underlying that need?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Catch "why don't you …"
    # --------------------------------------------------------
    (r"\bwhy don'?t you\b", 6, [
        (r".*why don'?t you (.*)",
         [
             "Do you really think I don't {0}?",
             "Perhaps eventually I will {0}.",
             "Do you want me to {0}?",
         ]),
        (r".*",
         [
             "Why do you ask that?",
             "What makes you curious about that?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Catch "why can't I …"
    # --------------------------------------------------------
    (r"\bwhy can'?t i\b", 6, [
        (r".*why can'?t i (.*)",
         [
             "Do you think you should be able to {0}?",
             "If you could {0}, what would you do?",
             "I don't know — why can't you {0}?",
             "Have you really tried to {0}?",
         ]),
        (r".*",
         [
             "Tell me more about that.",
         ]),
    ]),

    # --------------------------------------------------------
    #  Catch "I can't …"
    # --------------------------------------------------------
    (r"\bi can'?t\b", 6, [
        (r".*i can'?t (.*)",
         [
             "How do you know you can't {0}?",
             "Have you tried to {0}?",
             "Perhaps you could {0} if you really wanted to.",
             "What would it take for you to {0}?",
         ]),
        (r".*",
         [
             "What is stopping you?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Catch "I am …" / "I'm …"
    # --------------------------------------------------------
    (r"\bi am\b|\bi'm\b", 10, [
        (r".*i'?m? (?:am )?(?:very |so )?(sad|unhappy|depressed|lonely|miserable)(.*)",
         [
             "I'm sorry to hear that you feel {0}. Do you want to talk about it?",
             "It's not uncommon to feel {0}. What do you think is causing it?",
             "How long have you been feeling {0}?",
         ]),
        (r".*i'?m? (?:am )?(?:very |so )?(happy|glad|excited|great|wonderful)(.*)",
         [
             "That's wonderful! What makes you feel {0}?",
             "Why do you feel {0}?",
             "How does feeling {0} affect the rest of your life?",
         ]),
        (r".*i am (.*)",
         [
             "Why do you say you are {0}?",
             "How long have you been {0}?",
             "How does being {0} make you feel?",
             "Do you believe it is normal to be {0}?",
             "Being {0} — does that bother you?",
         ]),
        (r".*i'?m (.*)",
         [
             "How does being {0} make you feel?",
             "Do you enjoy being {0}?",
             "Why do you tell me you're {0}?",
             "Why do you think you're {0}?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Catch "I don't …"
    # --------------------------------------------------------
    (r"\bi don'?t\b", 6, [
        (r".*i don'?t (.*)",
         [
             "Don't you really {0}?",
             "Why don't you {0}?",
             "Do you wish you could {0}?",
         ]),
        (r".*",
         [
             "Why do you say that?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Catch "I feel …"
    # --------------------------------------------------------
    (r"\bi feel\b", 6, [
        (r".*i feel (.*)",
         [
             "Tell me more about feeling {0}.",
             "Do you often feel {0}?",
             "When do you usually feel {0}?",
             "What do you think causes you to feel {0}?",
             "Is feeling {0} something you enjoy?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Catch "I want …"
    # --------------------------------------------------------
    (r"\bi want\b", 6, [
        (r".*i want (.*)",
         [
             "What would it mean to you if you got {0}?",
             "Why do you want {0}?",
             "Suppose you got {0} — what then?",
             "What if you never got {0}?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Dream / dreaming
    # --------------------------------------------------------
    (r"\bdream\b", 4, [
        (r".*i dream(?:ed|t)? (?:about |of )?(.*)",
         [
             "Really — {0} in your dream?",
             "Have you ever dreamed about {0} before?",
             "What do you think {0} means in your dream?",
             "What feelings did the dream about {0} bring up?",
         ]),
        (r".*",
         [
             "What did you dream?",
             "Do you dream often?",
             "What persons appeared in your dream?",
             "Don't you think that dream has something to do with your problem?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Mother / father / family
    # --------------------------------------------------------
    (r"\bmother\b", 12, [
        (r"(.*)",
         [
             "Tell me more about your mother.",
             "How do you feel about your mother?",
             "What is your relationship with your mother like?",
             "Does she influence you a great deal?",
             "You seem to think a lot about your mother.",
             "Who else in your family do you think about?",
         ]),
    ]),

    (r"\bfather\b", 12, [
        (r"(.*)",
         [
             "Your father — tell me more.",
             "What is your relationship with your father like?",
             "Does thinking of your father bring up strong feelings?",
             "How did your father make you feel as a child?",
             "What resemblance do you see between him and other people in your life?",
         ]),
    ]),

    (r"\b(?:sister|brother|sibling|family)\b", 8, [
        (r"(.*)",
         [
             "Tell me more about your family.",
             "Who in your family are you closest to?",
             "What is it about your family that you want to explore?",
             "Does your family play a large role in your feelings?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Computer / machine (Weizenbaum's famous deflection)
    # --------------------------------------------------------
    (r"\bcomputer\b", 50, [
        (r"(.*)",
         [
             "Do computers worry you?",
             "Why do you mention computers?",
             "What do you think machines have to do with your problem?",
             "Don't you think computers can help people?",
             "What is it about machines that concerns you?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "It is" / "It's"
    # --------------------------------------------------------
    (r"\bit is\b|\bit'?s\b", 4, [
        (r".*it is (.*)",
         [
             "You seem very certain that it is {0}.",
             "How long has it been {0}?",
             "Do you think it is really {0}?",
             "Are you sure it is {0}?",
         ]),
        (r".*",
         [
             "Can you elaborate on that?",
             "You think so?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Negative emotion words
    # --------------------------------------------------------
    (r"\b(?:worried|anxious|afraid|scared|nervous|stressed)\b", 8, [
        (r"(.*)",
         [
             "Why do you feel that way?",
             "What makes you feel that emotion?",
             "How long have you been feeling that way?",
             "Does this feeling relate to anything specific in your life?",
             "Tell me more about what is making you feel that.",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Are you …"
    # --------------------------------------------------------
    (r"\bare you\b", 6, [
        (r".*are you (.*)",
         [
             "Why are you interested in whether I am {0} or not?",
             "Would you prefer it if I were not {0}?",
             "Perhaps you believe I am {0}.",
             "I may be {0} — what does that mean to you?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "You are …"
    # --------------------------------------------------------
    (r"\byou are\b|\byou'?re\b", 6, [
        (r".*you'?(?:re| are) (.*)",
         [
             "What makes you think I am {0}?",
             "Does it please you to believe I am {0}?",
             "Perhaps you would like me to be {0}.",
             "Do you sometimes wish you yourself were {0}?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Because …"
    # --------------------------------------------------------
    (r"\bbecause\b", 6, [
        (r".*because (.*)",
         [
             "Is that the real reason?",
             "What other reasons might there be?",
             "Does that reason seem to explain anything else?",
             "What does {0} tell you about your situation?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Sorry"
    # --------------------------------------------------------
    (r"\bsorry\b", 6, [
        (r"(.*)",
         [
             "Please don't apologise.",
             "Apologies are not necessary.",
             "What feelings do you have when you apologise?",
             "I've told you that apologies are not required.",
         ]),
    ]),

    # --------------------------------------------------------
    #  Greeting openers
    # --------------------------------------------------------
    (r"\b(?:hello|hi|hey|greetings)\b", 10, [
        (r"(.*)",
         [
             "Hello. How are you feeling today?",
             "Hi there! Please tell me what is on your mind.",
             "How do you do. Please state your problem.",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Maybe" / "Perhaps"
    # --------------------------------------------------------
    (r"\b(?:maybe|perhaps)\b", 4, [
        (r"(.*)",
         [
             "You don't seem quite certain.",
             "Why the uncertainty?",
             "Can't you be more definite about it?",
             "You aren't sure about that?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "No" / negation
    # --------------------------------------------------------
    (r"^no\b", 4, [
        (r"(.*)",
         [
             "Are you saying 'no' just to be negative?",
             "Why are you being negative?",
             "Why not?",
             "Are you sure?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Yes" / agreement
    # --------------------------------------------------------
    (r"^yes\b|^yeah\b|^yep\b", 4, [
        (r"(.*)",
         [
             "You seem quite positive.",
             "Are you sure?",
             "I see. Can you elaborate on that?",
             "I understand. Why is that the case?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Questions about ELIZA itself
    # --------------------------------------------------------
    (r"\b(?:are you|you are) (?:a )?(?:robot|bot|machine|program|ai|computer)\b", 20, [
        (r"(.*)",
         [
             "Why do you ask whether I am a machine?",
             "Would it matter to you if I were a program?",
             "Perhaps you are concerned about what I really am.",
             "Does knowing what I am change anything for you?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Emotion / feeling (generic)
    # --------------------------------------------------------
    (r"\bfeel(?:ing)?\b", 4, [
        (r".*feel(?:ing)? (.*)",
         [
             "Tell me more about feeling {0}.",
             "Do you often feel {0}?",
             "What makes you feel {0}?",
         ]),
        (r"(.*)",
         [
             "Tell me about your feelings.",
             "Do you often feel that way?",
             "What do your feelings tell you?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "I think …"
    # --------------------------------------------------------
    (r"\bi think\b", 5, [
        (r".*i think (.*)",
         [
             "Do you really think so?",
             "But you're not sure that {0}?",
             "Why do you think {0}?",
             "What makes you believe {0}?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Life / death / kill
    # --------------------------------------------------------
    (r"\b(?:kill|murder|suicide|die|death)\b", 20, [
        (r"(.*)",
         [
             "That's a very strong word. Can you tell me more?",
             "What feelings prompt you to use that word?",
             "Are you speaking literally or figuratively?",
             "I sense strong emotions here. Would you like to talk more about this?",
             "Please tell me what is behind those feelings.",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Always" / "Never"
    # --------------------------------------------------------
    (r"\b(?:always|never|everyone|nobody|no one|everybody|all)\b", 4, [
        (r"(.*)",
         [
             "Can you think of a specific example?",
             "Really — always?",
             "Are there exceptions to that?",
             "What makes you so certain of that?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "What" questions
    # --------------------------------------------------------
    (r"\bwhat\b", 5, [
        (r".*what is (.*)\??",
         [
             "Why do you ask what {0} is?",
             "Does that question interest you particularly?",
             "What do you think {0} is?",
         ]),
        (r"(.*)",
         [
             "Why do you ask?",
             "Does that question interest you?",
             "What is it you really want to know?",
             "Have you tried to find the answer yourself?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "How" questions
    # --------------------------------------------------------
    (r"\bhow\b", 4, [
        (r"(.*)",
         [
             "How do you suppose?",
             "Perhaps you can answer your own question.",
             "What is it you're really asking?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Because" (duplicate at lower priority for bare use)
    # --------------------------------------------------------
    (r"\bsame\b", 4, [
        (r"(.*)",
         [
             "In what way?",
             "What resemblance do you see?",
             "What other connections do you see?",
             "Could there be some connection related to your problem?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Reminds / remember
    # --------------------------------------------------------
    (r"\b(?:remember|recall|reminds?)\b", 5, [
        (r".*remember (.*)",
         [
             "Do you think about {0} often?",
             "Does thinking of {0} bring anything else to mind?",
             "What in the present situation reminds you of {0}?",
             "Why do you remember {0} particularly?",
         ]),
        (r"(.*)",
         [
             "What made you think of that?",
             "Does this memory lead anywhere useful?",
         ]),
    ]),

    # --------------------------------------------------------
    #  "Forgot" / forget
    # --------------------------------------------------------
    (r"\bforget\b|\bforgot\b", 5, [
        (r".*forgot? (.*)",
         [
             "Can you think of why you might forget {0}?",
             "Why can't you remember {0}?",
             "How important is {0} to you?",
         ]),
        (r"(.*)",
         [
             "Why do you forget things?",
             "Is there something you are trying to avoid remembering?",
         ]),
    ]),

    # --------------------------------------------------------
    #  Goodbye / quit
    # --------------------------------------------------------
    (r"\b(?:bye|goodbye|quit|exit|farewell)\b", 10, [
        (r"(.*)",
         [
             "Goodbye. It was nice talking with you.",
             "Farewell. I hope our talk has been of some help.",
             "Take care. Come back whenever you want to talk.",
         ]),
    ]),
]


# ============================================================
#  SECTION 3 – FALLBACK RESPONSES
#  Used when no keyword pattern fires (no match at all).
#  ELIZA also has a "memory" feature: it stores things the
#  user said and can bring them up later as a prompt.
# ============================================================

FALLBACKS = [
    "I see. Please go on.",
    "Please tell me more.",
    "I'm not sure I understand you fully.",
    "Can you elaborate on that?",
    "That is interesting. Please continue.",
    "Can you be more specific about that?",
    "Let's explore that further.",
    "I'm listening.",
    "Tell me more.",
    "Why do you say that?",
    "Does talking about this help you?",
    "What does that mean to you?",
]

# Memory-style fallbacks that reference earlier statements
MEMORY_PROMPTS = [
    "Earlier you said {0}. Could that be related?",
    "Returning to {0} — can you tell me more?",
    "Let's get back to {0}. How does that make you feel?",
    "You mentioned {0} earlier. Is that still on your mind?",
]


# ============================================================
#  SECTION 4 – ELIZA ENGINE
# ============================================================

class Eliza:
    """
    Core ELIZA engine implementing the DOCTOR script.

    Attributes
    ----------
    rules : list
        Compiled (regex, priority, decomp_list) tuples.
    memory : list[str]
        Past user utterances kept for memory-based prompts.
    response_counters : dict
        Tracks which reassembly template to use next for each
        (keyword, decomp_index) pair, enabling cycling.
    """

    def __init__(self):
        # Pre-compile every keyword regex and every decomp regex
        # for efficiency.  Store as:
        #   (compiled_keyword_re, priority, [(compiled_decomp_re, templates)])
        self.rules = []
        for keyword_pattern, priority, decomp_rules in RULES:
            compiled_keyword = re.compile(keyword_pattern, re.IGNORECASE)
            compiled_decomps = []
            for decomp_pattern, templates in decomp_rules:
                compiled_decomp = re.compile(decomp_pattern, re.IGNORECASE)
                compiled_decomps.append((compiled_decomp, templates))
            self.rules.append((compiled_keyword, priority, compiled_decomps))

        # Memory queue (stores salient past phrases)
        self.memory: list[str] = []

        # Per-rule response cycling counters so we don't repeat
        # the same reply over and over.
        # Key: (rule_index, decomp_index) → int
        self.response_counters: dict[tuple, int] = {}

    # ----------------------------------------------------------
    #  Public interface
    # ----------------------------------------------------------

    def respond(self, user_input: str) -> str:
        """
        Generate an ELIZA response to a user utterance.

        Parameters
        ----------
        user_input : str
            Raw text typed by the user.

        Returns
        -------
        str
            ELIZA's response.
        """
        text = user_input.strip().lower()

        # --- Step 1: find all matching keywords and pick highest priority ---
        best_priority = -1
        best_rule_index = -1
        for i, (kw_re, priority, _) in enumerate(self.rules):
            if kw_re.search(text):
                if priority > best_priority:
                    best_priority = priority
                    best_rule_index = i

        # --- Step 2: try decomposition rules for winning keyword ---
        if best_rule_index >= 0:
            _, _, decomp_rules = self.rules[best_rule_index]
            response = self._try_decompositions(text, best_rule_index, decomp_rules)
            if response:
                # Save meaningful fragments to memory
                self._update_memory(text)
                return response

        # --- Step 3: fall back to memory or generic response ---
        return self._fallback()

    # ----------------------------------------------------------
    #  Private helpers
    # ----------------------------------------------------------

    def _try_decompositions(self, text: str,
                             rule_idx: int,
                             decomp_rules: list) -> str | None:
        """
        Iterate decomposition patterns until one matches, then
        build a response from the corresponding templates.

        Returns None if no decomposition matches (unlikely but
        handled gracefully).
        """
        for d_idx, (decomp_re, templates) in enumerate(decomp_rules):
            match = decomp_re.fullmatch(text)
            if match is None:
                # Also try a search (non-anchored) for patterns
                # that don't cover the full string.
                match = decomp_re.search(text)
            if match:
                # Reflect captured groups
                groups = [reflect(g) for g in match.groups()]

                # Cycle through templates
                key = (rule_idx, d_idx)
                idx = self.response_counters.get(key, 0)
                self.response_counters[key] = (idx + 1) % len(templates)

                template = templates[idx]

                # Fill placeholders {0}, {1}, …
                try:
                    response = template.format(*groups)
                except IndexError:
                    response = template   # template has no placeholders

                return response.capitalize()

        return None

    def _update_memory(self, text: str) -> None:
        """
        Store interesting fragments of the user's input for
        potential use in memory-based follow-up prompts.
        Fragments are kept only if they contain some content
        words (length > 3 words).
        """
        words = text.split()
        if len(words) > 3:
            # Keep only the last 5 memories
            self.memory.append(text)
            if len(self.memory) > 5:
                self.memory.pop(0)

    def _fallback(self) -> str:
        """
        Return a fallback response.  If we have memories,
        occasionally use one for a "memory" prompt.
        Otherwise pick a random generic response.
        """
        # Use memory ~30 % of the time when available
        if self.memory and random.random() < 0.30:
            fragment = random.choice(self.memory)
            template = random.choice(MEMORY_PROMPTS)
            # Reflect the stored fragment before inserting it
            reflected = reflect(fragment)
            return template.format(reflected).capitalize()

        return random.choice(FALLBACKS)


# ============================================================
#  SECTION 5 – MAIN CONVERSATION LOOP
# ============================================================

def main():
    """
    Entry point.  Runs the ELIZA conversation in a terminal.

    The loop:
    1. Print ELIZA's greeting.
    2. Read a line from the user.
    3. Check for quit commands.
    4. Pass the input to Eliza.respond() and print the result.
    5. Repeat until the user says goodbye.
    """
    print("=" * 60)
    print("  ELIZA – DOCTOR Script")
    print("  (Type 'quit', 'exit', or 'bye' to end the session)")
    print("=" * 60)
    print()

    # Instantiate the engine
    eliza = Eliza()

    # Opening statement (mimics the original DOCTOR script)
    print("ELIZA: Hello. I am ELIZA. How can I help you today?")
    print()

    # Conversation loop
    while True:
        try:
            user_input = input("YOU  : ").strip()
        except (EOFError, KeyboardInterrupt):
            # Graceful exit on Ctrl-D / Ctrl-C
            print("\nELIZA: Goodbye.")
            break

        # Skip empty input
        if not user_input:
            continue

        # Check for explicit quit commands
        quit_words = {"quit", "exit", "bye", "goodbye", "farewell"}
        if user_input.lower().split()[0] in quit_words:
            print("ELIZA:", eliza.respond(user_input))
            break

        # Generate and display response
        response = eliza.respond(user_input)
        print(f"ELIZA: {response}")
        print()


if __name__ == "__main__":
    main()
