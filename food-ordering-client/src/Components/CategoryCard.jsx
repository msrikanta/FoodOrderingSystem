function CategoryCard({ category, onSelect }) {

    return (

        <button
            className="btn btn-outline-primary me-2 mb-2"
            onClick={() => onSelect(category.id)}>

            {category.name}

        </button>

    );

}

export default CategoryCard;