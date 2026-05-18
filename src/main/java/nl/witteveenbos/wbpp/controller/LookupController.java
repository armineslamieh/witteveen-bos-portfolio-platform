package nl.witteveenbos.wbpp.controller;

import lombok.AllArgsConstructor;
import nl.witteveenbos.wbpp.domain.UserRole;
import nl.witteveenbos.wbpp.dto.response.ClientOptionDTO;
import nl.witteveenbos.wbpp.dto.response.UserOptionDTO;
import nl.witteveenbos.wbpp.repository.ClientRepository;
import nl.witteveenbos.wbpp.repository.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api")
public class LookupController {

    private final ClientRepository clientRepository;
    private final UserRepository userRepository;

    @GetMapping("/clients")
    public List<ClientOptionDTO> getClients() {
        return clientRepository.findAllByOrderByNameAsc().stream()
                .map(client -> new ClientOptionDTO(client.getId(), client.getName()))
                .toList();
    }

    @GetMapping("/users")
    public List<UserOptionDTO> getUsers(@RequestParam(required = false) UserRole role) {
        if (role == null) {
            return userRepository.findByActiveTrueOrderByFullNameAsc().stream()
                    .map(user -> new UserOptionDTO(user.getId(), user.getFullName(), user.getRole().name()))
                    .toList();
        }

        return userRepository.findByRoleAndActiveTrueOrderByFullNameAsc(role).stream()
                .map(user -> new UserOptionDTO(user.getId(), user.getFullName(), user.getRole().name()))
                .toList();
    }
}
