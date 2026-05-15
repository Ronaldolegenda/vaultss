const URL = "https://teachablemachine.withgoogle.com/models/S_-fbzAuc/";

let model, webcam, labelContainer, maxPredictions;

async function init() {
    try {
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";

        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();

        const flip = true;

        webcam = new tmImage.Webcam(350, 350, flip);

        await webcam.setup();
        await webcam.play();

        window.requestAnimationFrame(loop);

        const container = document.getElementById("webcam-container");
        container.innerHTML = "";
        container.appendChild(webcam.canvas);

        labelContainer = document.getElementById("label-container");
        labelContainer.innerHTML = "";

        for (let i = 0; i < maxPredictions; i++) {
            labelContainer.appendChild(document.createElement("div"));
        }

    } catch (err) {
        console.error(err);
        alert("Camera or model failed. Check console (F12).");
    }
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const prediction = await model.predict(webcam.canvas);

    for (let i = 0; i < maxPredictions; i++) {
        labelContainer.childNodes[i].innerHTML =
            prediction[i].className + ": " +
            prediction[i].probability.toFixed(2);
    }

    const thumbsUp = prediction.find(
        p => p.className === "Thumbs Up - Unlocked"
    );

    if (thumbsUp && thumbsUp.probability > 0.90) {
        document.getElementById("status").innerHTML = "✅ Access Granted";

        setTimeout(() => {
            window.location.href = "secret.html";
        }, 1500);

    } else {
        document.getElementById("status").innerHTML = "🔒 Locked";
    }
}

// IMPORTANT FIX
window.init = init;