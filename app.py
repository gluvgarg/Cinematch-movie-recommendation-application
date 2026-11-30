
import pickle

from flask import Flask, jsonify, render_template

app = Flask(__name__)


from huggingface_hub import hf_hub_download

# Hugging Face repository
HF_REPO_ID = "luvgarg/cinematch-models"

# Download model files
movies_path = hf_hub_download(
    repo_id=HF_REPO_ID,
    filename="movie_list.pkl"
)

similarity_path = hf_hub_download(
    repo_id=HF_REPO_ID,
    filename="similarity.pkl"
)

# Load model files
with open(movies_path, "rb") as f:
    movies = pickle.load(f)

with open(similarity_path, "rb") as f:
    similarity = pickle.load(f)



# Movie recommendation function
def recommend(movie):

    index = movies[movies['title'] == movie].index[0]

    distances = sorted(
        list(enumerate(similarity[index])),
        reverse=True,
        key=lambda x: x[1]
    )

    recommended_movie_names = []

    for i in distances[1:6]:
        recommended_movie_names.append(
            movies.iloc[i[0]].title
        )

    return recommended_movie_names


# Render homepage
@app.route('/')
def home():
    return render_template('index.html')


# Get all movie names
@app.route('/movies')
def get_all_movies():

    movie_names = movies['title'].tolist()

    return jsonify({"movies": movie_names})


# Get movie recommendations
@app.route('/recommend/<movie>')
def get_recommendations(movie):

    if movie not in movies['title'].values:
        return jsonify({"error": "Movie not found"}), 404

    recommendations = recommend(movie)

    return jsonify({
        "searched_movie": movie,
        "recommendations": recommendations
    })


if __name__ == '__main__':
    app.run(debug=True, use_reloader=False)
