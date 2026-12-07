package com.example.shipmentapi.service;

import com.example.shipmentapi.entity.Hub;
import com.example.shipmentapi.repository.HubRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class HubService {

    private final HubRepository hubRepository;

    public HubService(HubRepository hubRepository) {
        this.hubRepository = hubRepository;
    }

    @Transactional(readOnly = true)
    public List<Hub> findAll() {
        return hubRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Hub findById(Long id) {
        return hubRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Hub not found"));
    }

    public Hub create(Hub hub) {
        return hubRepository.save(hub);
    }

    public Hub update(Long id, Hub changes) {
        Hub hub = findById(id);
        hub.setHubCode(changes.getHubCode());
        hub.setHubName(changes.getHubName());
        hub.setCity(changes.getCity());
        hub.setAddress(changes.getAddress());
        hub.setContactNumber(changes.getContactNumber());
        return hubRepository.save(hub);
    }

    public void delete(Long id) {
        Hub hub = findById(id);
        hubRepository.delete(hub);
    }
}