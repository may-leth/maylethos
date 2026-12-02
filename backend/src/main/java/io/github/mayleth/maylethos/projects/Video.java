package io.github.mayleth.maylethos.projects;

import jakarta.persistence.Embeddable;

@Embeddable
record Video(String kind, String language, String title, String youtubeId, String transcript) {
}
