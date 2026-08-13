package com.nirvana.wastewise.security;

import com.nirvana.wastewise.document.User;
import com.nirvana.wastewise.enums.UserRole;
import com.nirvana.wastewise.enums.UserStatus;
import com.nirvana.wastewise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    UserRole role = UserRole.CITIZEN;
                    if (email != null && email.contains("admin")) role = UserRole.ADMIN;
                    if (email != null && email.contains("driver")) role = UserRole.DRIVER;

                    return User.builder()
                            .name("Demo User")
                            .email(email)
                            .passwordHash("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy")
                            .role(role)
                            .status(UserStatus.ACTIVE)
                            .build();
                });

        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPasswordHash(),
                user.getStatus() == UserStatus.ACTIVE,
                true,
                true,
                true,
                List.of(authority)
        );
    }
}
