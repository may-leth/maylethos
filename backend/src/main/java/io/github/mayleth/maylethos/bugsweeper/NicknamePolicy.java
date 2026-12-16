package io.github.mayleth.maylethos.bugsweeper;

import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
class NicknamePolicy {
    private static final Pattern MARKS = Pattern.compile("\\p{M}");
    private static final Pattern WORD_SEPARATORS = Pattern.compile("[ _-]+");

    private final Set<String> blockedWords;

    NicknamePolicy(BugsweeperProperties properties) {
        this.blockedWords = properties.blockedWords().stream()
            .map(NicknamePolicy::normalize)
            .collect(Collectors.toUnmodifiableSet());
    }

    boolean isBlocked(String nickname) {
        return WORD_SEPARATORS.splitAsStream(normalize(nickname)).anyMatch(blockedWords::contains);
    }

    String key(String nickname) {
        return nickname.toLowerCase(Locale.ROOT);
    }

    private static String normalize(String text) {
        String withoutAccents = MARKS.matcher(Normalizer.normalize(text, Normalizer.Form.NFD)).replaceAll("");
        return withoutAccents.toLowerCase(Locale.ROOT);
    }
}
