window.onload = function () {
    // Карта корпуса МИЭМ
    const campusCoordinates = ol.proj.fromLonLat([37.4098, 55.8035]);

    const map = new ol.Map({
        target: "map",
        layers: [
            new ol.layer.Tile({
                source: new ol.source.OSM()
            })
        ],
        view: new ol.View({
            center: campusCoordinates,
            zoom: 16
        })
    });

    const marker = document.createElement("div");
    marker.classList.add("campus-marker");
    marker.textContent = "МИЭМ";
    marker.title = "МИЭМ НИУ ВШЭ";

    const markerOverlay = new ol.Overlay({
        position: campusCoordinates,
        positioning: "bottom-center",
        element: marker,
        stopEvent: false
    });

    map.addOverlay(markerOverlay);

    // Элементы чата
    const chatForm = document.getElementById("chat-form");
    const chatInput = document.getElementById("chat-input");
    const chatMessages = document.getElementById("chat-messages");
    const voiceButton = document.getElementById("voice-button");
    const recordingStatus = document.getElementById("recording-status");

    let mediaRecorder = null;
    let audioChunks = [];
    let audioStream = null;

    const randomAnswers = [
        "Интересный вопрос. Я бы начал с информации на сайте ВШЭ.",
        "Пока у меня нет точного ответа, но можно обсудить это с преподавателем.",
        "Мне кажется, студенческий опыт у всех разный, поэтому здесь нет одного ответа.",
        "Хороший вопрос! На странице я постарался собрать самое основное."
    ];

    function getRandomItem(items) {
        const index = Math.floor(Math.random() * items.length);
        return items[index];
    }

    function addTextMessage(text, messageClass) {
        const message = document.createElement("div");
        message.classList.add("message", messageClass);
        message.textContent = text;
        chatMessages.appendChild(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function getAutomaticAnswer(text) {
        const lowerText = text.toLowerCase();

        if (lowerText.includes("привет") || lowerText.includes("здравствуй")) {
            return getRandomItem(["Привет! Рад тебя видеть.", "Привет! Что хочешь узнать?"]);
        }

        if (lowerText.includes("предмет") || lowerText.includes("курс") || lowerText.includes("учёб")) {
            return getRandomItem([
                "Больше всего мне нравятся теория вероятностей, анализ данных и методы оптимизации.",
                "На прикладной математике много теории, но постепенно появляются и практические задачи."
            ]);
        }

        if (lowerText.includes("вшэ") || lowerText.includes("университет")) {
            return getRandomItem([
                "ВШЭ даёт возможность выбирать курсы и участвовать в студенческих проектах.",
                "Для меня ВШЭ — это учёба, новые знакомства и возможность попробовать себя в проектах."
            ]);
        }

        if (lowerText.includes("адрес") || lowerText.includes("карта") || lowerText.includes("миэм")) {
            return "Корпус МИЭМ находится на Таллинской улице, он отмечен на карте выше.";
        }

        if (lowerText.includes("спасибо")) {
            return getRandomItem(["Пожалуйста!", "Рад, что смог помочь!", "Обращайся!"]);
        }

        return getRandomItem(randomAnswers);
    }

    function answerLater(userText) {
        window.setTimeout(function () {
            addTextMessage(getAutomaticAnswer(userText), "bot-message");
        }, 700);
    }

    chatForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const text = chatInput.value.trim();
        if (text === "") {
            return;
        }

        addTextMessage(text, "user-message");
        chatInput.value = "";
        answerLater(text);
    });

    function stopAudioTracks() {
        if (audioStream !== null) {
            audioStream.getTracks().forEach(function (track) {
                track.stop();
            });
            audioStream = null;
        }
    }

    function addVoiceMessage(audioUrl) {
        const message = document.createElement("div");
        const audio = document.createElement("audio");

        message.classList.add("message", "user-message", "voice-message");
        audio.controls = true;
        audio.src = audioUrl;
        message.appendChild(audio);
        chatMessages.appendChild(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        window.setTimeout(function () {
            addTextMessage(getRandomItem([
                "Голосовое получено! Это демонстрационный чат, поэтому я отвечу текстом.",
                "Спасибо за голосовое сообщение! Оно осталось только в этом браузере."
            ]), "bot-message");
        }, 700);
    }

    voiceButton.addEventListener("click", async function () {
        if (mediaRecorder !== null && mediaRecorder.state === "recording") {
            mediaRecorder.stop();
            voiceButton.textContent = "Записать голосовое";
            voiceButton.classList.remove("recording");
            recordingStatus.textContent = "Запись завершена.";
            return;
        }

        if (!navigator.mediaDevices || !window.MediaRecorder) {
            recordingStatus.textContent = "Этот браузер не поддерживает запись голосовых сообщений.";
            return;
        }

        try {
            audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioChunks = [];
            mediaRecorder = new MediaRecorder(audioStream);

            mediaRecorder.addEventListener("dataavailable", function (event) {
                if (event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            });

            mediaRecorder.addEventListener("stop", function () {
                const audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType });
                const audioUrl = URL.createObjectURL(audioBlob);
                addVoiceMessage(audioUrl);
                stopAudioTracks();
            });

            mediaRecorder.start();
            voiceButton.textContent = "Остановить запись";
            voiceButton.classList.add("recording");
            recordingStatus.textContent = "Идёт запись... Нажмите кнопку ещё раз, чтобы остановить.";
        } catch (error) {
            recordingStatus.textContent = "Не удалось получить доступ к микрофону.";
            stopAudioTracks();
        }
    });
};
