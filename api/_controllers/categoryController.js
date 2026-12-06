const Category = require('../_models/categoryModel');
const { computeQuestionCoverageSummary } = require('./questionController');

const createCategory = async (req, res) => {
    try {
        const { name, isEnabled } = req.body;
        if (!name || !String(name).trim()) {
            return res.status(400).json({ message: 'Category name is required' });
        }

        const cleanName = String(name).trim();

        const existing = await Category.findByName(cleanName);
        if (existing) {
            return res.status(400).json({ message: 'Category already exists' });
        }

        const id = await Category.create(cleanName, isEnabled !== false);
        res.status(201).json({ message: 'Category created successfully', id, name: cleanName, isEnabled: isEnabled !== false });
    } catch (error) {
        console.error('Create Category Error:', error);
        res.status(500).json({ message: error.message || 'Server error creating category' });
    }
};

const getCategories = async (req, res) => {
    try {
        const categories = await Category.getAll();
        const enabledOnly = req.query.enabledOnly === 'true' || req.query.activeOnly === 'true';
        const hasQuestionsOnly = req.query.hasQuestions === 'true' || req.query.public === 'true';
        let result = categories;
        if (enabledOnly) {
            result = result.filter(c => c.isEnabled !== false);
        }
        if (hasQuestionsOnly) {
            result = result.filter(c => Number(c.questionCount || 0) > 0);
        }
        res.json(result);
    } catch (error) {
        console.error('Get Categories Error:', error);
        res.status(500).json({ message: 'Server error fetching categories' });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, isEnabled } = req.body;

        if (name === undefined && isEnabled === undefined) {
            return res.status(400).json({ message: 'Either name or isEnabled is required' });
        }

        await Category.update(id, { name, isEnabled });
        res.json({ success: true, message: 'Category updated successfully' });
    } catch (error) {
        console.error('Update Category Error:', error);
        res.status(500).json({ message: error.message || 'Server error updating category' });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteQuestions = req.query.deleteQuestions !== 'false';
        const result = await Category.delete(id, deleteQuestions);
        const msg = result.deletedQuestions > 0
            ? `Category "${result.name}" and ${result.deletedQuestions} associated question(s) deleted successfully.`
            : `Category "${result.name}" deleted successfully.`;
        res.json({ success: true, message: msg, ...result });
    } catch (error) {
        console.error('Delete Category Error:', error);
        res.status(500).json({ message: error.message || 'Server error deleting category' });
    }
};

async function disableEmptyCategoriesCore({ categoryIds = null, onlyNonStarter = true } = {}) {
    const coverage = await computeQuestionCoverageSummary();
    const enabledReal = (coverage.categories || []).filter(
        c => c && c.isEnabled !== false && c.id && !/^(mem_)?cat_|^pack_/.test(String(c.id))
    );

    let targets = [];
    if (Array.isArray(categoryIds) && categoryIds.length > 0) {
        const requestedIdSet = new Set(categoryIds.map(id => String(id)));
        targets = enabledReal.filter(
            c => requestedIdSet.has(String(c.id)) && (Number(c.directQuestionCount || 0) === 0 || Number(c.questionCount || 0) === 0)
        );
    } else if (onlyNonStarter) {
        targets = enabledReal.filter(
            c => (Number(c.questionCount || 0) === 0 && !c.hasStarterPack) || Boolean(c.isDuplicateAlias)
        );
    } else {
        targets = enabledReal.filter(
            c => Number(c.questionCount || 0) === 0 || Boolean(c.isDuplicateAlias)
        );
    }

    const disabledCategories = [];
    for (const cat of targets) {
        await Category.update(cat.id, { isEnabled: false });
        disabledCategories.push({
            id: cat.id,
            name: cat.name,
            reason: cat.isDuplicateAlias
                ? `Duplicate alias of ${cat.coveredByAlias}`
                : cat.isCombinedTrack
                    ? 'Unused combined track with 0 questions'
                    : 'Empty category with 0 questions'
        });
    }

    return {
        success: true,
        disabledCount: disabledCategories.length,
        disabledCategories,
        message: disabledCategories.length > 0
            ? `Disabled ${disabledCategories.length} unused/duplicate empty categor${disabledCategories.length === 1 ? 'y' : 'ies'}.`
            : 'No unused or duplicate empty categories needed disabling.'
    };
}

const disableEmptyCategories = async (req, res) => {
    try {
        const { categoryIds, onlyNonStarter = true } = req.body || {};
        const result = await disableEmptyCategoriesCore({ categoryIds, onlyNonStarter });
        res.json(result);
    } catch (error) {
        console.error('Disable Empty Categories Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error disabling empty categories'
        });
    }
};

module.exports = {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory,
    disableEmptyCategories,
    disableEmptyCategoriesCore
};
