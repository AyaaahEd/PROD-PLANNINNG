package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.rollsout.model.RollsOutNumberResult;
import com.pfe.production.domain.rollsout.model.Size;
import org.springframework.stereotype.Service;

@Service
public class GetRollsOutNumber {
    public RollsOutNumberResult generate(Size size, String quality) {
        RollsOutNumberResult result = new RollsOutNumberResult();
        String number = "RO-" + System.currentTimeMillis();
        result.setNumber(number);
        result.setBarcode(number + "-BC");
        return result;
    }
}
