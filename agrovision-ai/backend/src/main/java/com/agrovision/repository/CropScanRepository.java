package com.agrovision.repository;

import com.agrovision.model.CropScan;
import com.agrovision.model.Farmer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropScanRepository extends JpaRepository<CropScan, Long> {
    List<CropScan> findByFarmerOrderByScannedAtDesc(Farmer farmer);
}
