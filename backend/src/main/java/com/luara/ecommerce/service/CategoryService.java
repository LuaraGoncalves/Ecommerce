package com.luara.ecommerce.service;

import com.luara.ecommerce.dto.request.CategoryRequestDTO;
import com.luara.ecommerce.dto.response.CategoryResponseDTO;
import com.luara.ecommerce.entity.Category;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.exception.ResourceNotFoundException;
import com.luara.ecommerce.mapper.CategoryMapper;
import com.luara.ecommerce.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    public CategoryService(CategoryRepository categoryRepository, CategoryMapper categoryMapper) {
        this.categoryRepository = categoryRepository;
        this.categoryMapper = categoryMapper;
    }

    public List<CategoryResponseDTO> findAll() {
        return categoryRepository.findAll().stream().map(categoryMapper::toDto).toList();
    }

    @Transactional
    public CategoryResponseDTO create(CategoryRequestDTO request) {
        categoryRepository.findByNameIgnoreCase(request.name())
                .ifPresent(category -> {
                    throw new BusinessException("Categoria já existe.");
                });
        return categoryMapper.toDto(categoryRepository.save(new Category(request.name(), request.description())));
    }

    @Transactional
    public CategoryResponseDTO update(Long id, CategoryRequestDTO request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
        category.setName(request.name());
        category.setDescription(request.description());
        return categoryMapper.toDto(category);
    }
}
