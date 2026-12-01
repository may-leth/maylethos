package io.github.mayleth.maylethos.profile;

import io.github.mayleth.api.ProfileApi;
import io.github.mayleth.api.model.Profile;
import io.github.mayleth.maylethos.shared.Language;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ProfileController implements ProfileApi {
    private final ProfileProperties profile;

    ProfileController(ProfileProperties profile) {
        this.profile = profile;
    }

    @Override
    public ResponseEntity<Profile> getProfile(String acceptLanguage){
        Language language = Language.fromHeader(acceptLanguage);
        return ResponseEntity.ok(new Profile(profile.name(), profile.role().in(language), profile.stack()));
    }
}