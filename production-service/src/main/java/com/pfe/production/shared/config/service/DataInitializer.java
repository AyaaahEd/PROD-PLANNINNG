package com.pfe.production.shared.config.service;

import com.pfe.production.domain.machine.model.Machine;
import com.pfe.production.domain.machine.repository.MachineRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalTime;
import java.util.List;

/**
 * Seeds the database with the 6 production machines on first startup.
 * Equivalent of the legacy {@code bin/create_machines.php}.
 *
 * <p>
 * Controlled via {@code app.init.seed-machines=true} in application config.
 * </p>
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final MachineRepository machineRepository;

    @Value("${app.init.seed-machines:false}")
    private boolean seedMachines;

    public DataInitializer(MachineRepository machineRepository) {
        this.machineRepository = machineRepository;
    }

    @Override
    public void run(String... args) {
        if (!seedMachines) {
            log.info("Machine seeding disabled (app.init.seed-machines=false)");
            return;
        }

        if (machineRepository.count() > 0) {
            log.info("Machines already exist ({} found), skipping seed", machineRepository.count());
            return;
        }

        log.info("Seeding 6 production machines...");
        List<Machine> machines = createMachines();
        machineRepository.saveAll(machines);
        log.info("Seeded {} machines successfully", machines.size());
    }

    private List<Machine> createMachines() {
        return List.of(
                buildMachine("Colaris 1", "colaris-1", "Digital printer (primary)",
                        buildRegularSchedule("06:00", "22:00"),
                        buildSpeed("0700", 120.0, Machine.SpeedType.METER),
                        buildSpeed("0600", 100.0, Machine.SpeedType.METER),
                        buildSpeed("0201", 150.0, Machine.SpeedType.METER)),

                buildMachine("Colaris 2", "colaris-2", "Digital printer (secondary)",
                        buildRegularSchedule("06:00", "22:00"),
                        buildSpeed("0700", 120.0, Machine.SpeedType.METER),
                        buildSpeed("0600", 100.0, Machine.SpeedType.METER)),

                buildMachine("Cutting Machine", "cutting", "Post-print cutting",
                        buildRegularSchedule("06:00", "18:00"),
                        buildSpeed("0700", 200.0, Machine.SpeedType.PIECES_RANGE),
                        buildSpeed("0600", 180.0, Machine.SpeedType.PIECES_RANGE)),

                buildMachine("Sewing Machine", "sewing", "Border sewing (Viva, etc.)",
                        buildRegularSchedule("07:00", "17:00"),
                        buildSpeed("0499", 60.0, Machine.SpeedType.METER_CIRCUMFERENCE),
                        buildSpeed("0500", 60.0, Machine.SpeedType.METER_CIRCUMFERENCE)),

                buildMachine("Coating + Inline", "coating-inline", "Coating and inline finishing",
                        buildRegularSchedule("06:00", "22:00"),
                        buildSpeed("0700", 80.0, Machine.SpeedType.SQUARE_METER_RANGE),
                        buildSpeed("1001", 60.0, Machine.SpeedType.SQUARE_METER_RANGE)),

                buildMachine("EFI Printer", "efi", "EFI digital printer for special products",
                        buildRegularSchedule("08:00", "18:00"),
                        buildSpeed("EFI", 90.0, Machine.SpeedType.METER)));
    }

    private Machine buildMachine(String name, String location, String processingType,
            List<Machine.RegularWorkTime> schedule,
            Machine.Speed... speeds) {
        Machine m = new Machine();
        m.setName(name);
        m.setLocation(location);
        m.setDeleted(false);

        Machine.WorkTimes wt = new Machine.WorkTimes();
        wt.setRegular(schedule);
        m.setWorkTimes(wt);

        m.setSpeeds(List.of(speeds));

        Machine.Setup setup = new Machine.Setup();
        setup.setSetupTime(15); // Default 15 min setup
        setup.setUnit("minutes");
        m.setSetup(setup);

        return m;
    }

    private List<Machine.RegularWorkTime> buildRegularSchedule(String start, String end) {
        return List.of("MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY").stream()
                .map(day -> {
                    Machine.RegularWorkTime rwt = new Machine.RegularWorkTime();
                    rwt.setDayOfWeek(day);
                    rwt.setStartTime(LocalTime.parse(start));
                    rwt.setEndTime(LocalTime.parse(end));
                    return rwt;
                })
                .toList();
    }

    private Machine.Speed buildSpeed(String qualityCode, double speed, Machine.SpeedType type) {
        Machine.Speed s = new Machine.Speed();
        s.setQualityCode(qualityCode);
        s.setSpeed(speed);
        s.setSpeedType(type);
        s.setEfficiency(0.85); // 85% default efficiency
        s.setUnit("m/h");
        return s;
    }
}


