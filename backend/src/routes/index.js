const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const turmaController = require('../controllers/turmaController');
const alunoController = require('../controllers/alunoController');
const matriculaController = require('../controllers/matriculaController');

router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.get('/auth/session/:sessionId', authController.verificarSessao);

router.get('/turmas', turmaController.listarTurmas);
router.get('/turmas/estatisticas', turmaController.obterEstatisticas);
router.get('/turmas/:id', turmaController.buscarTurmaPorId);
router.post('/turmas', turmaController.criarTurma);
router.put('/turmas/:id', turmaController.atualizarTurma);
router.delete('/turmas/:id', turmaController.deletarTurma);

router.get('/alunos', alunoController.listarAlunos);
router.get('/alunos/:id', alunoController.buscarAlunoPorId);
router.get('/alunos/:id/estatisticas', alunoController.obterEstatisticasAluno);
router.post('/alunos', alunoController.criarAluno);

router.post('/matriculas', matriculaController.realizarMatricula);
router.delete('/matriculas', matriculaController.cancelarMatricula);
router.get('/matriculas/aluno/:alunoId', matriculaController.listarTurmasAluno);
router.get('/matriculas/turma/:turmaId', matriculaController.listarAlunosTurma);

router.get('/', (req, res) => {
  res.json({
    message: 'API Sistema de Matrículas Universitárias',
    versao: '1.0.0'
  });
});

module.exports = router;
