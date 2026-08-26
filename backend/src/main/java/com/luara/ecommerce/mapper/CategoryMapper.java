package com.luara.ecommerce.mapper;

import com.luara.ecommerce.dto.response.CategoryResponseDTO;
import com.luara.ecommerce.entity.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public CategoryResponseDTO toDto(Category category) {
        if (category == null) {
            return null;
        }
        return new CategoryResponseDTO(category.getId(), category.getName(), category.getDescription());
    }
}
