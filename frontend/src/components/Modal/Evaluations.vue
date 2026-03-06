<script setup>

import { defineProps, defineEmits, computed, toRefs } from 'vue';

const emits = defineEmits(['closeModal'])

const props = defineProps({

    openModal: {
        type: Boolean,
        require: true
    },
    gh: {
        type: String,
        require: true
    },
    ep: {
        type: String,
        require: true
    },
    et: {
        type: String,
        require: true
    },
    ea: {
        type: String,
        require: true
    },
    em: {
        type: String,
        require: true
    }

})


const { openModal, gh, ep, et, ea, em} = toRefs(props)

const closeModal = () =>  emits('closeModal')

</script>

<template>
    <Teleport to="body">
        <div class="modal" v-if="openModal">
            <div class="card">
                <div class="header">Evaluaciones Completadas</div>
                <div class="body">

                    <div class="skill">
                        <div class="skill-name">GESTIÓN HUMANA</div>
                        <div class="skill-level">
                            <div v-if="gh === 'ELEGIBLE'" class="skill-percent" style="width: 100%"></div>
                            <div v-else class="skill-percent" style="width: 0%"></div>
                        </div>
                        <div v-if="gh === 'ELEGIBLE'" class="skill-percent-number">100%</div>
                        <div v-else class="skill-percent-number">0%</div>
                    </div>

                    <div class="skill">
                        <div class="skill-name">PSICOLOGÍA</div>
                        <div class="skill-level">
                            <div v-if="ep === 'S'" class="skill-percent" style="width: 100%"></div>
                            <div v-else class="skill-percent" style="width: 0%"></div>
                        </div>
                        <div v-if="ep === 'S'" class="skill-percent-number">100%</div>
                        <div v-else class="skill-percent-number">0%</div>
                    </div>

                    <div class="skill">
                        <div class="skill-name">TÉCNICA</div>
                        <div class="skill-level">
                            <div v-if="et === 'S'" class="skill-percent" style="width: 100%"></div>
                            <div v-else class="skill-percent" style="width: 0%"></div>
                        </div>
                        <div v-if="et === 'S'" class="skill-percent-number">100%</div>
                        <div v-else class="skill-percent-number">0%</div>
                    </div>

                    <div class="skill">
                        <div class="skill-name">AP</div>
                        <div class="skill-level">
                            <div v-if="ea === 'S'"  class="skill-percent" style="width: 100%"></div>
                            <div v-else  class="skill-percent" style="width: 0%"></div>
                        </div>
                        <div v-if="ea === 'S'" class="skill-percent-number">100%</div>
                        <div v-else class="skill-percent-number">0%</div>
                    </div>

                    <div class="skill">
                        <div class="skill-name">MÉDICA</div>
                        <div class="skill-level">
                            <div v-if="em === 'S'" class="skill-percent" style="width: 100%"></div>
                            <div v-else class="skill-percent" style="width: 0%"></div>
                        </div>
                        <div v-if="em === 'S'" class="skill-percent-number">100%</div>
                        <div v-else class="skill-percent-number">0%</div>
                    </div>
                </div>

                <button class="button_ok" @click="closeModal" > Si! Estoy de acuerdo </button>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>

.button_ok {
  display: inline-flex;
  padding: 0.5rem 1rem;
  background-color: #FEDA02;
  color: #143E8F;
  font-size: 1rem;
  line-height: 1.5rem;
  font-weight: 800;
  justify-content: center;
  width: 100%;
  border-radius: 0.375rem;
  border-width: 1px;
  border-color: transparent;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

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

.card {
    width: 300px;
    background-color: #F3F6F9;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    border-radius: 10px;
    overflow: hidden;
}

.header {
    background-color: #004390;
    color: #fff;
    padding: 20px;
    text-align: center;
    font-size: 18px;
}

.body {
    padding: 20px;
    color: #143E8F;
}

.skill {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
}

.skill-name {
    width: 120px;
    font-size: 14px;
}

.skill-level {
    width: 160px;
    height: 10px;
    background-color: red;
    border-radius: 10px;
    overflow: hidden;
    margin-left: 20px;
}

.skill-percent {
    background-color: #143E8F;
    height: 100%;
}

.skill-percent-number {
    margin-left: 20px;
    font-size: 16px;
}
</style>