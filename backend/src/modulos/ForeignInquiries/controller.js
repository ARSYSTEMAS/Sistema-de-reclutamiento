const db = require("./sql");

function countries() {

    return db.countries();
}

function states(id) {

    return db.states(id);
}

function cities(country,state) {

    return db.cities(country, state);
}

function obpl() {

    return db.obpl();
}

module.exports = {
    countries,
    states,
    cities,
    obpl

}