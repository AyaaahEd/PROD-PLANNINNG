package com.pfe.production.domain.machine.repository;

import com.pfe.production.domain.machine.model.Machine;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MachineRepository extends MongoRepository<Machine, String> {
    Optional<Machine> findByName(String name);

    @org.springframework.data.mongodb.repository.Query("{ 'name': ?0, 'deleted': { $ne: true } }")
    Optional<Machine> findByNameActive(String name);

    List<Machine> findByProcessing(Machine.MachineProcessing processing);

    List<Machine> findByProcessingAndStatus(Machine.MachineProcessing processing, Machine.MachineStatus status);
}

