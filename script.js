function start() {
    var countryName = document.getElementById("countryName").value.trim();
    var showArea = document.getElementById("showArea");
    showArea.innerHTML = "<p>Searching...</p>";

    var webAddress =
        "https://api.restcountries.com/countries/v5?q=" + encodeURIComponent(countryName);

    fetch(webAddress, {
        headers: {
            "Authorization": "Bearer rc_live_29d81a0ac5c14defa8aa55d35fb4845f"
        }
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(errBody => {
                throw new Error(
                    "API error " + res.status + ": " +
                    (errBody.errors?.[0]?.message || "unknown error")
                );
            });
        }
        return res.json();
    })
    .then(data => {
        // If the typed text is exactly a country name, show only that country
        var all = data.data.objects;
        var exact = all.filter(c => c.names.common.toLowerCase() === countryName.toLowerCase());
        showCountry(exact.length ? exact : all);
    })
    .catch(err => {
        console.error(err);
        showArea.innerHTML = `<p style="color:red">${err.message}</p>`;
    });
}

function showCountry(data) {
    var oldContent = document.getElementById("showArea");
    oldContent.innerHTML = "";

    if (!data || data.length === 0) {
        oldContent.innerHTML = "<p>No countries found.</p>";
        return;
    }

    data.forEach(function (country, p) {
        var capital = country.capitals?.[0];
        var languages = Object.values(country.languages || {}).map(l => l.name).join(", ");
        var currencies = Object.values(country.currencies || {}).map(c => c.name).join(", ");

        var newDiv = document.createElement("div");
        newDiv.classList.add("innerStyle");
        newDiv.innerHTML = `
            <img src="${country.flag.url_png}" alt="Flag of ${country.names.common}">
            <h2>${country.names.common}</h2>
            <p>Capital: ${capital ? capital.name : "N/A"}</p>
            <p>Population: ${country.population?.toLocaleString() || "N/A"}</p>
            <p>Region: ${country.region || "N/A"}</p>
            <p>Area: ${country.area?.kilometers?.toLocaleString() || "N/A"} km²</p>
            <p>Languages: ${languages || "N/A"}</p>
            <p>Currency: ${currencies || "N/A"}</p>
            <div id="weather${p}" class="weather"></div>
        `;

        if (capital?.coordinates) {
            var button = document.createElement("button");
            button.textContent = "More Details";
            // Added this way so names with apostrophes (e.g. N'Djamena) don't break
            button.onclick = function () {
                weather(capital.coordinates.lat, capital.coordinates.lng, capital.name, "weather" + p);
            };
            newDiv.appendChild(button);
        }
        oldContent.appendChild(newDiv);
    });
}

function weather(latitude, longitude, capital, boxId) {
    var box = document.getElementById(boxId);
    box.innerHTML = "Loading weather...";

    var webAddress =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + latitude +
        "&longitude=" + longitude +
        "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m";

    fetch(webAddress)
        .then(res => {
            if (!res.ok) throw new Error("Weather error " + res.status);
            return res.json();
        })
        .then(data => {
            var now = data.current;
            box.innerHTML = `
                <h3>Weather in ${capital}</h3>
                <p>Temperature: ${now.temperature_2m} °C</p>
                <p>Feels like: ${now.apparent_temperature} °C</p>
                <p>Humidity: ${now.relative_humidity_2m}%</p>
                <p>Wind Speed: ${now.wind_speed_10m} km/h</p>
            `;
        })
        .catch(err => {
            console.error(err);
            box.innerHTML = "Couldn't fetch weather data.";
        });
}