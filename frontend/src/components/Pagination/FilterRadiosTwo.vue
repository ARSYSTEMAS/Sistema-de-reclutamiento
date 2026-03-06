<script setup>
import { defineEmits } from 'vue';


const emits = defineEmits(['filter'])

const filter = (e) => {

    emits('filter', e.target.value);
}

</script>

<template>

    Mostrar Filas
    <div class="radio-input">
 
        <label>
            <input value=10 name="value-radio" id="value-1" type="radio" checked="" @change="filter">
            <span>10</span>
        </label>
        <label>
            <input value=50 name="value-radio" id="value-2" type="radio" @change="filter">
            <span>50</span>
        </label>
        <label>
            <input value=100 name="value-radio" id="value-3" type="radio" @change="filter">
            <span>100</span>
        </label>
        <label>
            <input value=500 name="value-radio" id="value-4" type="radio" @change="filter">
            <span>500</span>
        </label>
        <span class="selection"></span>
    </div>
    
</template>

<style scoped>

.radio-input input {
    display: none;
}

.radio-input {
    --container_width: 300px;
    position: relative;
    display: flex;
    align-items: center;
    border-radius: 9999px;
    background-color: #fff;
    color: #000000;
    width: var(--container_width);
    overflow: hidden;
    border: 1px solid rgba(53, 52, 52, 0.226);
}

.radio-input label {
    width: 100%;
    padding: 10px;
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1;
    font-weight: 600;
    letter-spacing: -1px;
    font-size: 14px;
}

.selection {
    display: none;
    position: absolute;
    height: 100%;
    width: calc(var(--container_width) / 4);
    z-index: 0;
    left: 0;
    top: 0;
    transition: .15s ease;
}

.radio-input label:has(input:checked) {
    color: #fff;
}

.radio-input label:has(input:checked)~.selection {
    background-color: rgb(11 117 223);
    display: inline-block;
}

.radio-input label:nth-child(1):has(input:checked)~.selection {
    transform: translateX(calc(var(--container_width) * 0/4));
}

.radio-input label:nth-child(2):has(input:checked)~.selection {
    transform: translateX(calc(var(--container_width) * 1/4));
}

.radio-input label:nth-child(3):has(input:checked)~.selection {
    transform: translateX(calc(var(--container_width) * 2/4));
}

.radio-input label:nth-child(4):has(input:checked)~.selection {
    transform: translateX(calc(var(--container_width) * 3/4));
}
</style>