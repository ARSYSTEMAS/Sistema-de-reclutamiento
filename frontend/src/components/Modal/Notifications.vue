<script setup>
import { defineProps, defineEmits, computed, toRefs } from 'vue';

const emits = defineEmits(['closeModal'])

const props = defineProps({

    openModal: {
        type: Boolean,
        require: true
    },
    title: {
        type: String,
        require:true
    },
    description:{
        type:String,
        require:true
    }
})

const {title, description,openModal } = toRefs(props)

const close = () =>  emits('closeModal')

</script>

<template>
    <Teleport to="body">
        <div v-if="openModal" class="modal">
            <div class="cookie-card">
                
                <span class="title"><i class="bi bi-bell-fill" style="color: brown;"></i> {{ title }}</span>
                <p class="description">{{ description }}</p>
                
                <slot name="content"></slot>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>

.modal {

position: fixed;
left: 0;
top: 0;
right: 0;
bottom: 0;

display: flex;
align-items: center;
justify-content: center;
z-index: 2;

background-color: rgba(0, 0, 0, 0.5);
}

.cookie-card {
    max-width: 320px;
    padding: 1rem;
    background-color: #fff;
    border-radius: 10px;
    box-shadow: 20px 20px 30px rgba(0, 0, 0, .05);
}

.title {
    font-weight: 600;
    color: rgb(31 41 55);
}

.description {
    margin-top: 1rem;
    font-size: 0.875rem;
    line-height: 1.25rem;
    color: rgb(75 85 99);
}

.description a {
    --tw-text-opacity: 1;
    color: rgb(59 130 246);
}

.description a:hover {
    -webkit-text-decoration-line: underline;
    text-decoration-line: underline;
}

</style>