function FoodCard({ food, onAddToCart }) {

    return (

        <div className="card h-100 shadow-sm">

            <img
                src={food.imageUrl || "https://placehold.co/300x200?text=Food"}
                className="card-img-top"
                alt={food.name}
            />

            <div className="card-body">

                <h5>{food.name}</h5>

                <p>{food.description}</p>

                <h4 className="text-success">

                    ₹ {food.price}

                </h4>

                <button
                    className="btn btn-success w-100"
                    onClick={() => onAddToCart(food.id)}>

                    Add To Cart

                </button>
                

            </div>

        </div>

    );

}

export default FoodCard;