import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
  Modal,
  Image,

  // maldita logo do design deu problema
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

const RikasMatLogo = ({ size = 'normal', showSubtitle = false }) => {
  const isLarge = size === 'large';
  return (
    <View style={styles.logoRow}>
      <View
        style={[
          styles.pyramidContainer,
          isLarge && { transform: [{ scale: 1.25 }], marginRight: 10 },
        ]}
      >
        <MaterialCommunityIcons name="triangle" size={28} color="#5452F6" />
        <MaterialCommunityIcons
          name="triangle"
          size={20}
          color="#8C9EFF"
          style={{ position: 'absolute', right: -4, bottom: 0 }}
        />
      </View>
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[styles.logoRikas, isLarge && { fontSize: 32 }]}>Rikas</Text>
          <Text style={[styles.logoMat, isLarge && { fontSize: 32 }]}>Mat</Text>
        </View>
        {showSubtitle && <Text style={styles.logoSubtitle}>Finance Manager</Text>}
      </View>
    </View>
  );
};


const formatarMoeda = (valorTexto) => {
  const apenasNumeros = valorTexto.replace(/\D/g, '');
  if (!apenasNumeros) return '';
  const numero = parseInt(apenasNumeros, 10) / 100;
  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

const numeroParaMoeda = (valorNumero) => {
  return Number(valorNumero || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

const moedaParaNumero = (textoMoeda) => {
  if (!textoMoeda) return 0;
  const limpo = textoMoeda.replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(limpo) || 0;
};

const obterDataHoje = () => {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}`;
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [authMode, setAuthMode] = useState('register');

  // Dados de quando o usuario for colocar
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [celular, setCelular] = useState('');
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [showConfirmarSenha, setShowConfirmarSenha] = useState(false);
  const [erros, setErros] = useState({});



  // Renda do usuario 
  const [ateQuantoRecebe, setAteQuantoRecebe] = useState('');
  const [quantoExatamente, setQuantoExatamente] = useState('');
  const [temOutroMeio, setTemOutroMeio] = useState(null);
  const [valorOutroMeio, setValorOutroMeio] = useState('');
  const [erroRenda, setErroRenda] = useState('');

  const faixasSugeridas = ['R$ 1.500,00', 'R$ 3.000,00', 'R$ 5.000,00', 'R$ 10.000,00'];

  
  const [saldoVisivel, setSaldoVisivel] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState('Inicio');
  const [lancamentos, setLancamentos] = useState([]);

  // Categorias
  const [categorias, setCategorias] = useState([
    { id: 'c1', nome: 'Salário / Renda', tipo: 'receita', cor: '#16A34A', personalizada: false },
    { id: 'c2', nome: 'Renda Extra', tipo: 'receita', cor: '#059669', personalizada: false },
    { id: 'c3', nome: 'Alimentação', tipo: 'despesa', cor: '#DC2626', personalizada: false },
    { id: 'c4', nome: 'Transporte', tipo: 'despesa', cor: '#2563EB', personalizada: false },
    { id: 'c5', nome: 'Lazer', tipo: 'despesa', cor: '#7C3AED', personalizada: false },
    { id: 'c6', nome: 'Contas Fixas', tipo: 'despesa', cor: '#D97706', personalizada: false },
  ]);



  // Metas
  const [metas, setMetas] = useState([
    { id: 'm1', titulo: 'Reserva de Emergência', atual: 500, objetivo: 3000 },
    { id: 'm2', titulo: 'Upgrade Setup', atual: 350, objetivo: 2500 },
  ]);

  const [filtroRelatorio, setFiltroRelatorio] = useState('todos');


  // Perfil
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [nomeEdit, setNomeEdit] = useState('');
  const [emailEdit, setEmailEdit] = useState('');
  const [celularEdit, setCelularEdit] = useState('');
  const [photoModalVisible, setPhotoModalVisible] = useState(false);



  // Modais //  declarar uma variável constante, ou sla, varias  

  const [transacaoModalVisible, setTransacaoModalVisible] = useState(false);
  const [tipoTransacao, setTipoTransacao] = useState('despesa');
  const [tituloTransacao, setTituloTransacao] = useState('');
  const [categoriaTransacao, setCategoriaTransacao] = useState('');
  const [valorTransacao, setValorTransacao] = useState('');

  const [categoriaModalVisible, setCategoriaModalVisible] = useState(false);
  const [novaCatNome, setNovaCatNome] = useState('');
  const [novaCatTipo, setNovaCatTipo] = useState('despesa');
  const [novaCatCor, setNovaCatCor] = useState('#5442D6');

  const [metaModalVisible, setMetaModalVisible] = useState(false);
  const [novaMetaTitulo, setNovaMetaTitulo] = useState('');
  const [novaMetaObjetivo, setNovaMetaObjetivo] = useState('');
  const [novaMetaInicial, setNovaMetaInicial] = useState('');

  const [aporteModalVisible, setAporteModalVisible] = useState(false);
  const [metaSelecionada, setMetaSelecionada] = useState(null);
  const [valorAporte, setValorAporte] = useState('');

  // Telinha parecendo uma animação, que o ricard fez lá no figma | de bem vindo
  useEffect(() => {
    if (currentScreen === 'splash') {
      const timer = setTimeout(() => setCurrentScreen('welcome'), 2200);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  // Outra telinha  do ricard de bem vindo
  useEffect(() => {
    if (currentScreen === 'postLoginWelcome') {
      const timer = setTimeout(() => setCurrentScreen('income'), 2200);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);



  //  OUtra animação de tela - Perfeito vamos lá RikasMat
  useEffect(() => {
    if (currentScreen === 'perfectGo') {
      const timer = setTimeout(() => {
        setAbaAtiva('Inicio');
        setCurrentScreen('home');
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);


  const escolherFotoGaleria = async () => {
    setPhotoModalVisible(false);
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria.');
      return;
    }
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!resultado.canceled && resultado.assets?.length > 0) {
      setFotoPerfil(resultado.assets[0].uri);
    }
  };


  const tirarFotoCamera = async () => {
    setPhotoModalVisible(false);
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à câmera.');
      return;
    }
    const resultado = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!resultado.canceled && resultado.assets?.length > 0) {
      setFotoPerfil(resultado.assets[0].uri);
    }
  };


  const formatarTelefone = (text) => {
    const somenteNumeros = text.replace(/\D/g, '').slice(0, 11);
    if (somenteNumeros.length > 7) {
      return `(${somenteNumeros.slice(0, 2)}) ${somenteNumeros.slice(2, 7)}-${somenteNumeros.slice(7)}`;
    }
    if (somenteNumeros.length > 2) {
      return `(${somenteNumeros.slice(0, 2)}) ${somenteNumeros.slice(2)}`;
    }
    return somenteNumeros;
  };




  const handleNomeChange = (text) => {
    setNome(text.replace(/[0-9]/g, ''));
    if (erros.nome) setErros({ ...erros, nome: null });
  };

  const handleCelularChange = (text) => {
    setCelular(formatarTelefone(text));
    if (erros.celular) setErros({ ...erros, celular: null });
  };



  const validarEAvancarLogin = () => {
    let novosErros = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const numerosCelular = celular.replace(/\D/g, '');

    if (authMode === 'register') {
      if (!nome.trim() || nome.trim().length < 3) {
        novosErros.nome = 'Digite seu nome completo (apenas letras).';
      }
      if (numerosCelular.length !== 11) {
        novosErros.celular = 'Digite o DDD + 9 números do celular (11 dígitos).';
      }
    }

    if (!email.trim() || !emailRegex.test(email.trim())) {
      novosErros.email = 'Digite um e-mail válido (ex: nome@email.com).';
    }

    if (!senha || senha.length < 6) {
      novosErros.senha = 'A senha deve ter pelo menos 6 caracteres.';
    }

    if (authMode === 'register' && senha !== confirmarSenha) {
      novosErros.confirmarSenha = 'As senhas não coincidem.';
    }


    setErros(novosErros);

    if (Object.keys(novosErros).length === 0) {
      if (!nome.trim()) {
        const prefixo = email.split('@')[0];
        setNome(prefixo.charAt(0).toUpperCase() + prefixo.slice(1));
      }
      setCurrentScreen('postLoginWelcome');
    }
  };



  const handleSelecionarOutroMeio = (opcao) => {
    setTemOutroMeio(opcao);
    setErroRenda('');
    if (opcao === 'nao') setValorOutroMeio('');
  };


  const validarEAvancarRenda = () => {
    if (!ateQuantoRecebe && !quantoExatamente) {
      setErroRenda('Informe pelo menos sua faixa de renda ou o valor exato.');
      return;
    }
    if (temOutroMeio === null) {
      setErroRenda('Selecione "Sim" ou "Não" em Algum outro meio.');
      return;
    }
    if (temOutroMeio === 'sim' && !valorOutroMeio) {
      setErroRenda('Digite o valor do outro meio de renda.');
      return;
    }


    const rendaPrincipal = quantoExatamente
      ? moedaParaNumero(quantoExatamente)
      : moedaParaNumero(ateQuantoRecebe);
    const rendaExtra = temOutroMeio === 'sim' ? moedaParaNumero(valorOutroMeio) : 0;

    const listaInicial = [
      {
        id: '1',
        titulo: 'Renda Principal',
        categoria: 'Salário / Renda',
        valor: rendaPrincipal,
        tipo: 'receita',
        data: obterDataHoje(),
      },
    ];

    if (rendaExtra > 0) {
      listaInicial.push({
        id: '2',
        titulo: 'Renda Extra',
        categoria: 'Renda Extra',
        valor: rendaExtra,
        tipo: 'receita',
        data: obterDataHoje(),
      });
    }

    setLancamentos(listaInicial);
    setErroRenda('');
    setCurrentScreen('perfectGo');
  };

  const abrirModalTransacao = (tipo) => {
    setTipoTransacao(tipo);
    const primeiraCat = categorias.find((c) => c.tipo === tipo);
    setCategoriaTransacao(primeiraCat ? primeiraCat.nome : '');
    setTituloTransacao('');
    setValorTransacao('');
    setTransacaoModalVisible(true);
  };

  const handleSalvarTransacao = () => {
    const valorNum = moedaParaNumero(valorTransacao);
    if (!tituloTransacao.trim() || valorNum <= 0) {
      Alert.alert('Atenção', 'Preencha a descrição e o valor.');
      return;
    }

    const novaTransacao = {
      id: String(Date.now()),
      titulo: tituloTransacao.trim(),
      categoria: categoriaTransacao || (tipoTransacao === 'receita' ? 'Salário / Renda' : 'Alimentação'),
      valor: valorNum,
      tipo: tipoTransacao,
      data: obterDataHoje(),
    };


    setLancamentos([novaTransacao, ...lancamentos]);
    setTituloTransacao('');
    setCategoriaTransacao('');
    setValorTransacao('');
    setTransacaoModalVisible(false);
  };

  const excluirLancamento = (id) => {
    Alert.alert('Excluir', 'Remover este lançamento?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => setLancamentos(lancamentos.filter((item) => item.id !== id)),
      },
    ]);
  };


  const handleSalvarCategoria = () => {
    if (!novaCatNome.trim()) {
      Alert.alert('Atenção', 'Digite o nome da categoria.');
      return;
    }
    const jaExiste = categorias.some(
      (c) => c.nome.toLowerCase() === novaCatNome.trim().toLowerCase()
    );
    if (jaExiste) {
      Alert.alert('Atenção', 'Essa categoria já existe.');
      return;
    }

    const nova = {
      id: String(Date.now()),
      nome: novaCatNome.trim(),
      tipo: novaCatTipo,
      cor: novaCatCor,
      personalizada: true,
    };

    setCategorias([...categorias, nova]);
    setNovaCatNome('');
    setCategoriaModalVisible(false);
  };

  const excluirCategoria = (cat) => {
    Alert.alert(
      'Excluir categoria',
      `Deseja excluir "${cat.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            setCategorias(categorias.filter((item) => item.id !== cat.id));
          },
        },
      ]
    );
  };

  const handleSalvarMeta = () => {
    const objNum = moedaParaNumero(novaMetaObjetivo);
    const iniNum = moedaParaNumero(novaMetaInicial);

    if (!novaMetaTitulo.trim() || objNum <= 0) {
      Alert.alert('Atenção', 'Informe o nome e o valor objetivo.');
      return;
    }

    const novaMeta = {
      id: String(Date.now()),
      titulo: novaMetaTitulo.trim(),
      atual: iniNum,
      objetivo: objNum,
    };

    setMetas([...metas, novaMeta]);
    setNovaMetaTitulo('');
    setNovaMetaObjetivo('');
    setNovaMetaInicial('');
    setMetaModalVisible(false);
  };

  const handleConfirmarAporte = () => {
    const valorNum = moedaParaNumero(valorAporte);
    if (valorNum <= 0 || !metaSelecionada) {
      Alert.alert('Atenção', 'Digite um valor válido.');
      return;
    }

    setMetas(
      metas.map((m) =>
        m.id === metaSelecionada.id ? { ...m, atual: m.atual + valorNum } : m
      )
    );

    const lancamentoMeta = {
      id: String(Date.now()),
      titulo: `Meta: ${metaSelecionada.titulo}`,
      categoria: 'Metas',
      valor: valorNum,
      tipo: 'despesa',
      data: obterDataHoje(),
    };
    setLancamentos([lancamentoMeta, ...lancamentos]);

    setValorAporte('');
    setMetaSelecionada(null);
    setAporteModalVisible(false);
  };

  const iniciarEdicaoPerfil = () => {
    setNomeEdit(nome);
    setEmailEdit(email);
    setCelularEdit(celular);
    setEditandoPerfil(true);
  };

  const salvarEdicaoPerfil = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!nomeEdit.trim() || nomeEdit.trim().length < 3) {
      Alert.alert('Erro', 'Digite um nome válido.');
      return;
    }
    if (!emailRegex.test(emailEdit.trim())) {
      Alert.alert('Erro', 'Digite um e-mail válido.');
      return;
    }
    const telLimpo = celularEdit.replace(/\D/g, '');
    if (telLimpo.length > 0 && telLimpo.length !== 11) {
      Alert.alert('Erro', 'Celular inválido.');
      return;
    }

    setNome(nomeEdit.trim());
    setEmail(emailEdit.trim());
    setCelular(celularEdit);
    setEditandoPerfil(false);
  };


  // Tela incial, logo depos de colocar a meta de valores lá
  
  if (currentScreen === 'splash') {
    return (
      <TouchableOpacity
        activeOpacity={1}
        style={styles.centerScreen}
        onPress={() => setCurrentScreen('welcome')}
      >

        <StatusBar barStyle="dark-content" backgroundColor="#F2F3F7" />
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.splashTitle}>Bem vindo  Ao</Text>
          <View style={{ marginTop: 8 }}>
            <RikasMatLogo size="large" />
          </View>
        </View>
      </TouchableOpacity>
    );
  }

 
  // TEla

  if (currentScreen === 'welcome') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F2F3F7" />
        <View style={styles.welcomeContent}>
          <View style={styles.topHeader}>
            <RikasMatLogo showSubtitle />
            <TouchableOpacity
              style={styles.faleConoscoBtn}
              onPress={() => Alert.alert('Suporte RikasMat', 'Contato: suporterikasmat@gmail.com')}  // AURA
            >
              <Text style={styles.faleConoscoText}>Fale conosco</Text>
              <Feather name="arrow-right" size={16} color="#111" style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          </View>

          <Text style={styles.heroTitle}>
            Você está a um passo{'\n'}de otimizar sua carteira
          </Text>

          <View style={styles.illustrationBox}>
            <View style={styles.barsContainer}>
              <View style={[styles.bar, { height: 45, backgroundColor: '#A3BFFA' }]} />
              <View style={[styles.bar, { height: 70, backgroundColor: '#7F9CF5' }]} />
              <View style={[styles.bar, { height: 95, backgroundColor: '#667EEA' }]} />
              <View style={[styles.bar, { height: 125, backgroundColor: '#5452F6' }]} />
            </View>
            <Feather name="trending-up" size={42} color="#10B981" style={{ marginTop: 6 }} />
          </View>

          <View style={styles.authButtonsSection}>
            <TouchableOpacity
              style={styles.primaryPurpleButton}
              onPress={() => {
                setAuthMode('register');
                setErros({});
                setCurrentScreen('auth');
              }}
            >
              <Feather name="mail" size={20} color="#FFF" style={{ marginRight: 10 }} />
              <Text style={styles.primaryPurpleButtonText}>Continuar com o e-mail</Text>
            </TouchableOpacity>

            <View style={styles.bottomLinksRow}>
              <View style={{ flexDirection: 'row' }}>
                <Text style={styles.smallGrayText}>já possui uma conta? </Text>
                <TouchableOpacity
                  onPress={() => {
                    setAuthMode('login');
                    setErros({});
                    setCurrentScreen('auth');
                  }}
                >
                  <Text style={styles.linkBlueText}>Entrar</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setAuthMode('register');
                  setErros({});
                  setCurrentScreen('auth');
                }}
              >
                <Text style={styles.smallBoldText}>Crie sua conta</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.termsFooter}>
              Ao continuar, você concorda com os termos de Uso e a Política de Privacidade
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // TEla de login
 
  if (currentScreen === 'auth') {
    const isRegister = authMode === 'register';

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F2F3F7" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.formScroll} showsVerticalScrollIndicator={false}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setCurrentScreen('welcome')}>
              <Feather name="arrow-left" size={22} color="#333" />
            </TouchableOpacity>

            <RikasMatLogo size="large" showSubtitle />

            <Text style={styles.formTitle}>
              {isRegister ? 'Crie sua conta' : 'Acesse sua conta'}
            </Text>
            <Text style={styles.formSubtitle}>
              {isRegister
                ? 'Preencha seus dados para começar a otimizar sua carteira'
                : 'Digite seu e-mail e senha cadastrados'}
            </Text>

            {isRegister && (
              <View style={styles.inputWrapper}>
                <View style={[styles.inputBox, erros.nome && styles.inputBoxError]}>
                  <Feather name="user" size={20} color="#9CA3AF" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Nome completo"
                    placeholderTextColor="#9CA3AF"
                    value={nome}
                    onChangeText={handleNomeChange}
                    autoCapitalize="words"
                  />
                </View>
                {erros.nome && <Text style={styles.errorText}>{erros.nome}</Text>}
              </View>
            )}

            <View style={styles.inputWrapper}>
              <View style={[styles.inputBox, erros.email && styles.inputBoxError]}>
                <Feather name="mail" size={20} color="#9CA3AF" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="E-mail"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (erros.email) setErros({ ...erros, email: null });
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {erros.email && <Text style={styles.errorText}>{erros.email}</Text>}
            </View>

            {isRegister && (
              <View style={styles.inputWrapper}>
                <View style={[styles.inputBox, erros.celular && styles.inputBoxError]}>
                  <Feather name="phone" size={20} color="#9CA3AF" style={styles.inputIcon} />
                  <Text style={styles.ddiText}>+55</Text>
                  <View style={styles.verticalDivider} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="(11) 99999-9999"
                    placeholderTextColor="#9CA3AF"
                    value={celular}
                    onChangeText={handleCelularChange}
                    keyboardType="numeric"
                    maxLength={15}
                  />
                </View>
                {erros.celular && <Text style={styles.errorText}>{erros.celular}</Text>}
              </View>
            )}

            <View style={styles.inputWrapper}>
              <View style={[styles.inputBox, erros.senha && styles.inputBoxError]}>
                <Feather name="lock" size={20} color="#9CA3AF" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Senha"
                  placeholderTextColor="#9CA3AF"
                  value={senha}
                  onChangeText={(text) => {
                    setSenha(text);
                    if (erros.senha) setErros({ ...erros, senha: null });
                  }}
                  secureTextEntry={!showSenha}
                />
                <TouchableOpacity onPress={() => setShowSenha(!showSenha)}>
                  <Feather name={showSenha ? 'eye' : 'eye-off'} size={20} color="#9CA3AF" />
                </TouchableOpacity>
              </View>
              {erros.senha && <Text style={styles.errorText}>{erros.senha}</Text>}
            </View>

            {isRegister && (
              <View style={styles.inputWrapper}>
                <View style={[styles.inputBox, erros.confirmarSenha && styles.inputBoxError]}>
                  <Feather name="lock" size={20} color="#9CA3AF" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Confirmar senha"
                    placeholderTextColor="#9CA3AF"
                    value={confirmarSenha}
                    onChangeText={(text) => {
                      setConfirmarSenha(text);
                      if (erros.confirmarSenha) setErros({ ...erros, confirmarSenha: null });
                    }}
                    secureTextEntry={!showConfirmarSenha}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmarSenha(!showConfirmarSenha)}>
                    <Feather
                      name={showConfirmarSenha ? 'eye' : 'eye-off'}
                      size={20}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                </View>
                {erros.confirmarSenha && (
                  <Text style={styles.errorText}>{erros.confirmarSenha}</Text>
                )}
              </View>
            )}

            <TouchableOpacity style={styles.submitButton} onPress={validarEAvancarLogin}>
              <Text style={styles.submitButtonText}>
                {isRegister ? 'Criar sua conta' : 'Entrar'}
              </Text>
              <Feather name="arrow-right" size={20} color="#FFF" style={{ marginLeft: 10 }} />
            </TouchableOpacity>

            <View style={styles.switchAuthRow}>
              <Text style={styles.switchAuthText}>
                {isRegister ? 'você ja possui uma conta? ' : 'Ainda não tem conta? '}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setAuthMode(isRegister ? 'login' : 'register');
                  setErros({});
                }}
              >
                <Text style={styles.linkBlueText}>
                  {isRegister ? 'Entrar' : 'Criar conta'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.privacyBox}>
              <Feather
                name="lock"
                size={14}
                color="#4B5563"
                style={{ marginRight: 6, marginTop: 2 }}
              />
              <Text style={styles.privacyText}>
                Ao continuar, você concorda com os{' '}
                <Text style={styles.linkBlueText}>termos de Uso</Text> e a{' '}
                <Text style={styles.linkBlueText}>Política de Privacidade</Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  
  // Tela da animação bem vindo
  
  if (currentScreen === 'postLoginWelcome') {
    return (
      <TouchableOpacity
        activeOpacity={1}
        style={styles.centerScreen}
        onPress={() => setCurrentScreen('income')}
      >
        <StatusBar barStyle="dark-content" backgroundColor="#F2F3F7" />
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.splashTitle}>Bem vindo  Ao</Text>
          <View style={{ marginTop: 8 }}>
            <RikasMatLogo size="large" />
          </View>
        </View>
      </TouchableOpacity>
    );
  }

    // Tela do grafico la para poder configurar a renda
  
  if (currentScreen === 'income') {
    const campoOutroBloqueado = temOutroMeio !== 'sim';

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F2F3F7" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.formScroll} showsVerticalScrollIndicator={false}>
            <View style={{ marginTop: 10 }}>
              <RikasMatLogo size="large" showSubtitle />
            </View>

            <Text style={styles.incomeHeroTitle}>
              Quase lá, vamos ver sua renda{'\n'}primeiro ?
            </Text>

            <View style={styles.incomeInputCard}>
              <Text style={styles.incomeLabel}>Até quanto vc recebe:</Text>
              <View style={styles.incomeVerticalDivider} />
              <TextInput
                style={styles.incomeValueInput}
                placeholder="R$ 0,00"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={ateQuantoRecebe}
                onChangeText={(t) => {
                  setAteQuantoRecebe(formatarMoeda(t));
                  setErroRenda('');
                }}
              />
            </View>

            <View style={styles.chipsRow}>
              {faixasSugeridas.map((faixa) => {
                const ativo = ateQuantoRecebe === faixa;
                return (
                  <TouchableOpacity
                    key={faixa}
                    style={[styles.chipBtn, ativo && styles.chipBtnActive]}
                    onPress={() => {
                      setAteQuantoRecebe(faixa);
                      setErroRenda('');
                    }}
                  >
                    <Text style={[styles.chipText, ativo && styles.chipTextActive]}>
                      {faixa}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>


            <View style={[styles.incomeInputCard, { marginTop: 16 }]}>
              <Text style={styles.incomeLabel}>Quanto exatamente ?</Text>
              <View style={styles.incomeVerticalDivider} />
              <TextInput
                style={styles.incomeValueInput}
                placeholder="R$ 0,00"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={quantoExatamente}
                onChangeText={(t) => {
                  setQuantoExatamente(formatarMoeda(t));
                  setErroRenda('');
                }}
              />


            </View>

            <View style={styles.otherIncomeSection}>
              <Text style={styles.otherIncomeTitle}>Algum outro meio?</Text>

              <View style={styles.radioRow}>
                <TouchableOpacity
                  style={styles.radioOption}
                  onPress={() => handleSelecionarOutroMeio('sim')}
                >
                  <View
                    style={[
                      styles.radioCircle,
                      temOutroMeio === 'sim' && styles.radioCircleSelected,
                    ]}
                  >
                    {temOutroMeio === 'sim' && <View style={styles.radioInnerDot} />}
                  </View>
                  <Text style={styles.radioText}>Sim</Text>
                </TouchableOpacity>


                <View style={styles.radioSeparator} />

                <TouchableOpacity
                  style={styles.radioOption}
                  onPress={() => handleSelecionarOutroMeio('nao')}
                >
                  <View
                    style={[
                      styles.radioCircle,
                      temOutroMeio === 'nao' && styles.radioCircleSelected,
                    ]}
                  >
                    {temOutroMeio === 'nao' && <View style={styles.radioInnerDot} />}
                  </View>
                  <Text style={styles.radioText}>Não</Text>
                </TouchableOpacity>
              </View>


              <View style={styles.conditionalBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <Feather
                    name={campoOutroBloqueado ? 'lock' : 'unlock'}
                    size={13}
                    color={campoOutroBloqueado ? '#9CA3AF' : '#5442D6'}
                    style={{ marginRight: 5 }}
                  />
                  <Text
                    style={[
                      styles.conditionalLabel,
                      campoOutroBloqueado && { color: '#9CA3AF' },
                    ]}
                  >
                    {temOutroMeio === null
                      ? 'Selecione Sim ou Não'
                      : temOutroMeio === 'nao'
                      ? 'Nenhum outro meio selecionado'
                      : 'Se sim, qual valor? '}
                  </Text>
                </View>


                <View
                  style={[
                    styles.conditionalInputCard,
                    campoOutroBloqueado && styles.conditionalInputDisabled,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.conditionalInput,
                      campoOutroBloqueado && { color: '#9CA3AF' },
                    ]}
                    placeholder="R$ 0,00"
                    placeholderTextColor="#B0B5BD"
                    keyboardType="numeric"
                    editable={!campoOutroBloqueado}
                    value={valorOutroMeio}
                    onChangeText={(t) => {
                      setValorOutroMeio(formatarMoeda(t));
                      setErroRenda('');
                    }}
                  />
                </View>
              </View>
            </View>


            {erroRenda ? <Text style={styles.incomeErrorText}>{erroRenda}</Text> : null}

            <TouchableOpacity style={styles.submitButton} onPress={validarEAvancarRenda}>
              <Text style={styles.submitButtonText}>Continuar</Text>
            </TouchableOpacity>

            <View style={styles.privacyBox}>
              <Feather
                name="lock"
                size={14}
                color="#4B5563"
                style={{ marginRight: 6, marginTop: 2 }}
              />
              <Text style={styles.privacyText}>
                Ao continuar, você concorda com os{' '}
                <Text style={styles.linkBlueText}>termos de Uso</Text> e a{' '}
                <Text style={styles.linkBlueText}>Política de Privacidade</Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }



  
  // Tela da TRANSIÇÃO "Perfeito vamos lá RikasMat"
  
  if (currentScreen === 'perfectGo') {
    return (
      <TouchableOpacity
        activeOpacity={1}
        style={styles.centerScreen}
        onPress={() => {
          setAbaAtiva('Inicio');
          setCurrentScreen('home');
        }}
      >
        <StatusBar barStyle="dark-content" backgroundColor="#F2F3F7" />
        <View style={{ alignItems: 'center', paddingHorizontal: 24 }}>
          <Text style={styles.successTitle}>Perfeito vamos</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
            <Text style={styles.successTitle}>lá </Text>
            <RikasMatLogo size="large" />
          </View>
        </View>
      </TouchableOpacity>
    );
  }

// Parte dos caulculos

  const listaReceitas = lancamentos.filter((item) => item.tipo === 'receita');
  const listaDespesas = lancamentos.filter((item) => item.tipo === 'despesa');

  const totalReceitas = listaReceitas.reduce((acc, item) => acc + item.valor, 0);
  const totalDespesas = listaDespesas.reduce((acc, item) => acc + item.valor, 0);
  const saldoAtual = totalReceitas - totalDespesas;
  const primeiroNome = nome.trim() ? nome.trim().split(' ')[0] : 'Usuário';

  const maxValorGrafico = Math.max(totalReceitas, totalDespesas, 1);
  const alturaBarraReceita = Math.max((totalReceitas / maxValorGrafico) * 130, 6);
  const alturaBarraDespesa = Math.max((totalDespesas / maxValorGrafico) * 130, 6);

  const gastosPorCategoria = categorias
    .filter((c) => c.tipo === 'despesa')
    .map((cat) => {
      const soma = listaDespesas
        .filter((d) => d.categoria === cat.nome)
        .reduce((acc, d) => acc + d.valor, 0);
      return { ...cat, total: soma };
    })
    .filter((item) => item.total > 0);

  const SubScreenHeader = ({ titulo, onAcaoPress, corAcao = '#5442D6' }) => (
    <View style={styles.subHeaderRow}>
      <TouchableOpacity style={styles.subBackBtn} onPress={() => setAbaAtiva('Inicio')}>
        <Feather name="arrow-left" size={20} color="#111827" />
      </TouchableOpacity>
      <Text style={styles.subHeaderTitle}>{titulo}</Text>
      {onAcaoPress ? (
        <TouchableOpacity
          style={[styles.subAddBtn, { backgroundColor: corAcao }]}
          onPress={onAcaoPress}
        >
          <Feather name="plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 38 }} />
      )}
    </View>
  );

  
  // Tela principal

  return (
    <SafeAreaView style={styles.homeContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F6F8" />

   
      {abaAtiva === 'Receitas' && (
        <ScrollView contentContainerStyle={styles.homeScroll} showsVerticalScrollIndicator={false}>
          <SubScreenHeader
            titulo="Receitas"
            corAcao="#16A34A"
            onAcaoPress={() => abrirModalTransacao('receita')}
          />

          <View style={styles.simpleSummaryBox}>
            <Text style={styles.summaryBoxLabel}>Total de entradas</Text>
            <Text style={[styles.summaryBoxValue, { color: '#16A34A' }]}>
              {saldoVisivel ? numeroParaMoeda(totalReceitas) : 'R$ ••••••'}
            </Text>
            <TouchableOpacity
              style={[styles.simpleActionBtn, { backgroundColor: '#16A34A' }]}
              onPress={() => abrirModalTransacao('receita')}
            >
              <Text style={styles.simpleActionBtnText}>+ Nova receita</Text>
            </TouchableOpacity>
          </View>


          <Text style={styles.sectionHeading}>Entradas ({listaReceitas.length})</Text>

          <View style={styles.listCard}>
            {listaReceitas.length === 0 ? (
              <Text style={styles.emptyListText}>Nenhuma receita cadastrada.</Text>
            ) : (
              listaReceitas.map((item, index) => (
                <View
                  key={item.id}
                  style={[
                    styles.transactionRow,
                    index === listaReceitas.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transactionName}>{item.titulo}</Text>
                    <Text style={styles.transactionCategory}>
                      {item.categoria} • {item.data || 'Hoje'}
                    </Text>
                  </View>

                  <Text style={[styles.transactionAmount, { color: '#16A34A', marginRight: 12 }]}>
                    {saldoVisivel ? `+${numeroParaMoeda(item.valor)}` : '••••'}
                  </Text>

                  <TouchableOpacity onPress={() => excluirLancamento(item.id)}>
                    <Feather name="trash-2" size={16} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}

      //DESPESAS
      {abaAtiva === 'Despesas' && (
        <ScrollView contentContainerStyle={styles.homeScroll} showsVerticalScrollIndicator={false}>
          <SubScreenHeader
            titulo="Despesas"
            corAcao="#DC2626"
            onAcaoPress={() => abrirModalTransacao('despesa')}
          />

          <View style={styles.simpleSummaryBox}>
            <Text style={styles.summaryBoxLabel}>Total de saídas</Text>
            <Text style={[styles.summaryBoxValue, { color: '#DC2626' }]}>
              {saldoVisivel ? numeroParaMoeda(totalDespesas) : 'R$ ••••••'}
            </Text>
            <TouchableOpacity
              style={[styles.simpleActionBtn, { backgroundColor: '#DC2626' }]}
              onPress={() => abrirModalTransacao('despesa')}
            >
              <Text style={styles.simpleActionBtnText}>+ Nova despesa</Text>
            </TouchableOpacity>
          </View>


          <Text style={styles.sectionHeading}>Saidas ({listaDespesas.length})</Text>

          <View style={styles.listCard}>
            {listaDespesas.length === 0 ? (
              <Text style={styles.emptyListText}>Nenhuma despesa cadastrada.</Text>
            ) : (
              listaDespesas.map((item, index) => (
                <View
                  key={item.id}
                  style={[
                    styles.transactionRow,
                    index === listaDespesas.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transactionName}>{item.titulo}</Text>
                    <Text style={styles.transactionCategory}>
                      {item.categoria} • {item.data || 'Hoje'}
                    </Text>
                  </View>


                  <Text style={[styles.transactionAmount, { color: '#DC2626', marginRight: 12 }]}>
                    {saldoVisivel ? `-${numeroParaMoeda(item.valor)}` : '••••'}
                  </Text>

                  <TouchableOpacity onPress={() => excluirLancamento(item.id)}>
                    <Feather name="trash-2" size={16} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        </ScrollView>

      )}



      {abaAtiva === 'Categorias' && (
        <ScrollView contentContainerStyle={styles.homeScroll} showsVerticalScrollIndicator={false}>
          <SubScreenHeader
            titulo="Categorias"
            corAcao="#5442D6"
            onAcaoPress={() => setCategoriaModalVisible(true)}
          />


          <Text style={styles.sectionHeading}>Despesas</Text>
          <View style={styles.categoriesGrid}>
            {categorias
              .filter((c) => c.tipo === 'despesa')
              .map((cat) => {
                const totalCat = listaDespesas
                  .filter((d) => d.categoria === cat.nome)
                  .reduce((acc, d) => acc + d.valor, 0);


                return (
                  <View key={cat.id} style={styles.categoryCard}>
                    <View style={styles.catCardHeader}>
                      <View style={[styles.catDot, { backgroundColor: cat.cor }]} />
                      {cat.personalizada && (
                        <TouchableOpacity
                          onPress={() => excluirCategoria(cat)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Feather name="trash-2" size={15} color="#9CA3AF" />
                        </TouchableOpacity>
                      )}
                    </View>
                    <Text style={styles.catCardTitle}>{cat.nome}</Text>
                    <Text style={[styles.catCardAmount, { color: '#DC2626' }]}>
                      {saldoVisivel ? numeroParaMoeda(totalCat) : '••••'}
                    </Text>
                  </View>
                );
              })}
          </View>


          <Text style={[styles.sectionHeading, { marginTop: 18 }]}>Receitas</Text>
          <View style={styles.categoriesGrid}>
            {categorias
              .filter((c) => c.tipo === 'receita')
              .map((cat) => {
                const totalCat = listaReceitas
                  .filter((r) => r.categoria === cat.nome)
                  .reduce((acc, r) => acc + r.valor, 0);

                return (
                  <View key={cat.id} style={styles.categoryCard}>
                    <View style={styles.catCardHeader}>
                      <View style={[styles.catDot, { backgroundColor: cat.cor }]} />
                      {cat.personalizada && (
                        <TouchableOpacity
                          onPress={() => excluirCategoria(cat)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Feather name="trash-2" size={15} color="#9CA3AF" />
                        </TouchableOpacity>
                      )}
                    </View>
                    <Text style={styles.catCardTitle}>{cat.nome}</Text>
                    <Text style={[styles.catCardAmount, { color: '#16A34A' }]}>
                      {saldoVisivel ? numeroParaMoeda(totalCat) : '••••'}
                    </Text>
                  </View>
                );
              })}
          </View>


          <TouchableOpacity
            style={[styles.simpleActionBtn, { backgroundColor: '#5442D6', marginTop: 18 }]}
            onPress={() => setCategoriaModalVisible(true)}
          >
            <Text style={styles.simpleActionBtnText}>+ Nova categoria</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

       // METAS

      {abaAtiva === 'Metas' && (
        <ScrollView contentContainerStyle={styles.homeScroll} showsVerticalScrollIndicator={false}>
          <SubScreenHeader
            titulo="Metas"
            corAcao="#5442D6"
            onAcaoPress={() => setMetaModalVisible(true)}
          />

          {metas.map((meta) => {
            const progresso = Math.min(Math.round((meta.atual / meta.objetivo) * 100), 100);
            return (
              <View key={meta.id} style={styles.goalCard}>
                <View style={styles.goalTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.goalTitle}>{meta.titulo}</Text>
                    <Text style={styles.goalSubtitle}>
                      {saldoVisivel
                        ? `${numeroParaMoeda(meta.atual)} de ${numeroParaMoeda(meta.objetivo)}`
                        : '•••• de ••••'}
                    </Text>
                  </View>
                  <Text style={styles.goalPercent}>{progresso}%</Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progresso}%` }]} />
                </View>

                <TouchableOpacity
                  style={styles.goalDepositBtn}
                  onPress={() => {
                    setMetaSelecionada(meta);
                    setValorAporte('');
                    setAporteModalVisible(true);
                  }}
                >
                  <Text style={styles.goalDepositText}>+ Adicionar valor</Text>
                </TouchableOpacity>
              </View>
            );
          })}

          <TouchableOpacity
            style={[styles.simpleActionBtn, { backgroundColor: '#5442D6', marginTop: 6 }]}
            onPress={() => setMetaModalVisible(true)}
          >
            <Text style={styles.simpleActionBtnText}>+ Nova meta</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

            // relatorio
      {abaAtiva === 'Relatorios' && (
        <ScrollView contentContainerStyle={styles.homeScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.profileTopBar}>
            <Text style={styles.profilePageTitle}>Relatórios</Text>
            <TouchableOpacity onPress={() => setSaldoVisivel(!saldoVisivel)}>
              <Feather name={saldoVisivel ? 'eye' : 'eye-off'} size={20} color="#374151" />
            </TouchableOpacity>
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Entradas vs. Saídas</Text>

            <View style={styles.chartBarsArea}>
              <View style={styles.chartColumn}>
                <Text style={[styles.chartBarValue, { color: '#16A34A' }]}>
                  {saldoVisivel ? numeroParaMoeda(totalReceitas) : '••••'}
                </Text>
                <View style={styles.chartBarTrack}>
                  <View
                    style={[
                      styles.chartBarFill,
                      { height: alturaBarraReceita, backgroundColor: '#16A34A' },
                    ]}
                  />
                </View>
                <Text style={styles.chartBarLabel}>Entradas</Text>
              </View>

              <View style={styles.chartColumn}>
                <Text style={[styles.chartBarValue, { color: '#DC2626' }]}>
                  {saldoVisivel ? numeroParaMoeda(totalDespesas) : '••••'}
                </Text>
                <View style={styles.chartBarTrack}>
                  <View
                    style={[
                      styles.chartBarFill,
                      { height: alturaBarraDespesa, backgroundColor: '#DC2626' },
                    ]}
                  />
                </View>
                <Text style={styles.chartBarLabel}>Saídas</Text>
              </View>

              <View style={styles.chartColumn}>
                <Text
                  style={[
                    styles.chartBarValue,
                    { color: saldoAtual >= 0 ? '#5442D6' : '#DC2626' },
                  ]}
                >
                  {saldoVisivel ? numeroParaMoeda(saldoAtual) : '••••'}
                </Text>
                <View style={styles.chartBarTrack}>
                  <View
                    style={[
                      styles.chartBarFill,
                      {
                        height: Math.max((Math.max(saldoAtual, 0) / maxValorGrafico) * 130, 6),
                        backgroundColor: '#5442D6',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.chartBarLabel}>Saldo</Text>
              </View>
            </View>
          </View>


          {gastosPorCategoria.length > 0 && (
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Gastos por categoria</Text>
              {gastosPorCategoria.map((item) => {
                const perc = totalDespesas > 0 ? Math.round((item.total / totalDespesas) * 100) : 0;
                return (
                  <View key={item.id} style={{ marginTop: 12 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: '#111827' }}>
                        {item.nome} ({perc}%)
                      </Text>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: '#DC2626' }}>
                        {saldoVisivel ? numeroParaMoeda(item.total) : '••••'}
                      </Text>
                    </View>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${perc}%`, backgroundColor: item.cor },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}


          <Text style={styles.sectionHeading}>Movimentações</Text>

          <View style={styles.filterTabsRow}>
            {[
              { key: 'todos', label: 'Todos' },
              { key: 'receita', label: 'Entradas' },
              { key: 'despesa', label: 'Saídas' },
            ].map((f) => {
              const ativo = filtroRelatorio === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[styles.filterPill, ativo && styles.filterPillActive]}
                  onPress={() => setFiltroRelatorio(f.key)}
                >
                  <Text style={[styles.filterPillText, ativo && styles.filterPillTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.listCard}>
            {lancamentos
              .filter((item) =>
                filtroRelatorio === 'todos' ? true : item.tipo === filtroRelatorio
              )
              .map((item, index, arr) => {
                const isReceita = item.tipo === 'receita';
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.transactionRow,
                      index === arr.length - 1 && { borderBottomWidth: 0 },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.transactionName}>{item.titulo}</Text>
                      <Text style={styles.transactionCategory}>
                        {item.categoria} • {item.data || 'Hoje'}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.transactionAmount,
                        { color: isReceita ? '#16A34A' : '#DC2626' },
                      ]}
                    >
                      {saldoVisivel
                        ? `${isReceita ? '+' : '-'}${numeroParaMoeda(item.valor)}`
                        : '••••'}
                    </Text>
                  </View>
                );
              })}
          </View>
        </ScrollView>
      )}

      //PERFIL
      {abaAtiva === 'Perfil' && (
        <ScrollView contentContainerStyle={styles.homeScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.profileTopBar}>
            <Text style={styles.profilePageTitle}>Perfil</Text>
            {!editandoPerfil ? (
              <TouchableOpacity style={styles.editBadgeBtn} onPress={iniciarEdicaoPerfil}>
                <Text style={styles.editBadgeText}>Editar</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.saveBadgeBtn} onPress={salvarEdicaoPerfil}>
                <Text style={styles.saveBadgeText}>Salvar</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.profileHeroCard}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.bigAvatarWrapper}
              onPress={() => setPhotoModalVisible(true)}
            >
              {fotoPerfil ? (
                <Image source={{ uri: fotoPerfil }} style={styles.bigAvatarImage} />
              ) : (
                <View style={styles.bigAvatarPlaceholder}>
                  <Text style={styles.bigAvatarInitial}>
                    {primeiroNome.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}

              <View style={styles.cameraBadge}>
                <Feather name="camera" size={14} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <Text style={styles.profileDisplayName}>{nome || 'Usuário'}</Text>
            <Text style={styles.profileDisplayEmail}>{email || 'usuario@email.com'}</Text>
          </View>

          <View style={styles.listCard}>
            <View style={styles.infoFieldRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoFieldLabel}>Nome</Text>
                {editandoPerfil ? (
                  <TextInput
                    style={styles.infoFieldInput}
                    value={nomeEdit}
                    onChangeText={(t) => setNomeEdit(t.replace(/[0-9]/g, ''))}
                  />
                ) : (
                  <Text style={styles.infoFieldValue}>{nome || 'Não informado'}</Text>
                )}
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoFieldRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoFieldLabel}>E-mail</Text>
                {editandoPerfil ? (
                  <TextInput
                    style={styles.infoFieldInput}
                    value={emailEdit}
                    onChangeText={setEmailEdit}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                ) : (
                  <Text style={styles.infoFieldValue}>{email || 'Não informado'}</Text>
                )}
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoFieldRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoFieldLabel}>Celular</Text>
                {editandoPerfil ? (
                  <TextInput
                    style={styles.infoFieldInput}
                    value={celularEdit}
                    onChangeText={(t) => setCelularEdit(formatarTelefone(t))}
                    keyboardType="numeric"
                    maxLength={15}
                  />
                ) : (
                  <Text style={styles.infoFieldValue}>
                    {celular ? `+55 ${celular}` : 'Não cadastrado'}
                  </Text>
                )}
              </View>
            </View>
          </View>

          <View style={[styles.listCard, { marginTop: 16 }]}>
            <TouchableOpacity
              style={styles.actionMenuRow}
              onPress={() => setCurrentScreen('income')}
            >
              <Text style={styles.actionMenuText}>Alterar a sua renda mensal</Text>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() =>
              Alert.alert('Sair', 'Você quer sair da conta ?', [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Sair',
                  style: 'destructive',
                  onPress: () => {
                    setEditandoPerfil(false);
                    setCurrentScreen('welcome');
                  },
                },
              ])
            }
          >
            <Text style={styles.logoutButtonText}>Sair da conta</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

            // INICIO
      {abaAtiva === 'Inicio' && (
        <ScrollView contentContainerStyle={styles.homeScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.homeHeader}>
            <Text style={styles.homeGreeting}>Olá, {primeiroNome}</Text>

            <TouchableOpacity
              style={styles.profileAvatar}
              onPress={() => setAbaAtiva('Perfil')}
            >
              {fotoPerfil ? (
                <Image source={{ uri: fotoPerfil }} style={styles.headerAvatarImg} />
              ) : (
                <Text style={styles.profileAvatarText}>
                  {primeiroNome.charAt(0).toUpperCase()}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.balanceCard}>
            <View style={styles.balanceTopRow}>
              <Text style={styles.balanceLabel}>Saldo atual</Text>
              <TouchableOpacity onPress={() => setSaldoVisivel(!saldoVisivel)}>
                <Feather
                  name={saldoVisivel ? 'eye' : 'eye-off'}
                  size={19}
                  color="#4B5563"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.balanceBigValue}>
              {saldoVisivel ? numeroParaMoeda(saldoAtual) : 'R$ ••••••'}
            </Text>

            <View style={styles.summaryCardsRow}>
              <TouchableOpacity
                style={styles.summaryMiniCard}
                onPress={() => setAbaAtiva('Receitas')}
              >
                <Text style={styles.summaryMiniLabel}>Receitas</Text>
                <Text style={styles.summaryIncomeText}>
                  {saldoVisivel ? `+${numeroParaMoeda(totalReceitas)}` : '••••'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.summaryMiniCard}
                onPress={() => setAbaAtiva('Despesas')}
              >
                <Text style={styles.summaryMiniLabel}>Despesas</Text>
                <Text style={styles.summaryExpenseText}>
                  {saldoVisivel ? `-${numeroParaMoeda(totalDespesas)}` : '••••'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.quickActionsRow}>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => setAbaAtiva('Receitas')}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#16A34A' }]}>
                <Feather name="plus" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionLabel}>Receita</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => setAbaAtiva('Despesas')}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#DC2626' }]}>
                <Feather name="minus" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionLabel}>Despesa</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => setAbaAtiva('Categorias')}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#2563EB' }]}>
                <Feather name="grid" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionLabel}>Categorias</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => setAbaAtiva('Metas')}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#5442D6' }]}>
                <Feather name="target" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.quickActionLabel}>Metas</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.miniChartCard}
            onPress={() => setAbaAtiva('Relatorios')}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#111827' }}>
                Balanço do mês
              </Text>
              <Text style={{ fontSize: 12, color: '#5442D6', fontWeight: '600' }}>
                Ver gráfico ›
              </Text>
            </View>

            <View style={styles.dualBarTrack}>
              <View
                style={{
                  flex: totalReceitas || 1,
                  backgroundColor: '#16A34A',
                  height: '100%',
                }}
              />
              <View
                style={{
                  flex: totalDespesas,
                  backgroundColor: '#DC2626',
                  height: '100%',
                }}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.transactionsHeaderRow}>
            <Text style={styles.transactionsTitle}>Últimos lançamentos</Text>
            <TouchableOpacity onPress={() => setAbaAtiva('Relatorios')}>
              <Text style={styles.seeAllText}>Ver todos</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listCard}>
            {lancamentos.slice(0, 5).map((item, index, arr) => {
              const isReceita = item.tipo === 'receita';
              return (
                <View
                  key={item.id}
                  style={[
                    styles.transactionRow,
                    index === arr.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transactionName}>{item.titulo}</Text>
                    <Text style={styles.transactionCategory}>{item.categoria}</Text>
                  </View>

                  <Text
                    style={[
                      styles.transactionAmount,
                      { color: isReceita ? '#16A34A' : '#DC2626' },
                    ]}
                  >
                    {saldoVisivel
                      ? `${isReceita ? '+' : '-'}${numeroParaMoeda(item.valor)}`
                      : '••••'}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      // DEIXAR O FOOTER ROXINHO
      <View style={styles.bottomNavBar}>
        {[
          { key: 'Inicio', label: 'Início', icon: 'home' },
          { key: 'Receitas', label: 'Receitas', icon: 'arrow-up-circle' },
          { key: 'Despesas', label: 'Despesas', icon: 'arrow-down-circle' },
          { key: 'Relatorios', label: 'Relatórios', icon: 'bar-chart-2' },
          { key: 'Perfil', label: 'Perfil', icon: 'user' },
        ].map((tab) => {
          const ativo = abaAtiva === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.bottomNavItem}
              onPress={() => {
                setEditandoPerfil(false);
                setAbaAtiva(tab.key);
              }}
            >
              <Feather
                name={tab.icon}
                size={20}
                color={ativo ? '#FFFFFF' : 'rgba(255, 255, 255, 0.65)'}
              />
              <Text
                style={[
                  styles.bottomNavLabel,
                  ativo && { color: '#FFFFFF', fontWeight: '700' },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      // modal da foto
      <Modal
        visible={photoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPhotoModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Foto de perfil</Text>

            <TouchableOpacity style={styles.photoOptionRow} onPress={escolherFotoGaleria}>
              <Text style={styles.photoOptionText}>Escolher da galeria</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.photoOptionRow} onPress={tirarFotoCamera}>
              <Text style={styles.photoOptionText}>Tirar foto</Text>
            </TouchableOpacity>

            {fotoPerfil && (
              <TouchableOpacity
                style={styles.photoOptionRow}
                onPress={() => {
                  setFotoPerfil(null);
                  setPhotoModalVisible(false);
                }}
              >
                <Text style={[styles.photoOptionText, { color: '#DC2626' }]}>
                  Remover foto
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setPhotoModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>



    // transação
      <Modal
        visible={transacaoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTransacaoModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {tipoTransacao === 'receita' ? 'Nova receita' : 'Nova despesa'}
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Descrição"
              placeholderTextColor="#9CA3AF"
              value={tituloTransacao}
              onChangeText={setTituloTransacao}
            />

            <Text style={styles.modalMiniLabel}>Categoria</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 12 }}
            >
              {categorias
                .filter((c) => c.tipo === tipoTransacao)
                .map((cat) => {
                  const selecionada = categoriaTransacao === cat.nome;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.catSelectChip,
                        selecionada && { backgroundColor: cat.cor, borderColor: cat.cor },
                      ]}
                      onPress={() => setCategoriaTransacao(cat.nome)}
                    >
                      <Text
                        style={[
                          styles.catSelectChipText,
                          selecionada && { color: '#FFFFFF', fontWeight: '700' },
                        ]}
                      >
                        {cat.nome}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>

            <TextInput
              style={styles.modalInput}
              placeholder="R$ 0,00"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={valorTransacao}
              onChangeText={(t) => setValorTransacao(formatarMoeda(t))}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#E5E7EB' }]}
                onPress={() => setTransacaoModalVisible(false)}
              >
                <Text style={{ color: '#374151', fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  { backgroundColor: tipoTransacao === 'receita' ? '#16A34A' : '#DC2626' },
                ]}
                onPress={handleSalvarTransacao}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>


   // modal categoria
      <Modal
        visible={categoriaModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCategoriaModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nova categoria</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Nome da categoria"
              placeholderTextColor="#9CA3AF"
              value={novaCatNome}
              onChangeText={setNovaCatNome}
            />

            <Text style={styles.modalMiniLabel}>Tipo</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              <TouchableOpacity
                style={[
                  styles.typeToggleBtn,
                  novaCatTipo === 'despesa' && { backgroundColor: '#FEE2E2', borderColor: '#DC2626' },
                ]}
                onPress={() => setNovaCatTipo('despesa')}
              >
                <Text style={{ color: '#DC2626', fontWeight: '600' }}>Despesa</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeToggleBtn,
                  novaCatTipo === 'receita' && { backgroundColor: '#DCFCE7', borderColor: '#16A34A' },
                ]}
                onPress={() => setNovaCatTipo('receita')}
              >
                <Text style={{ color: '#16A34A', fontWeight: '600' }}>Receita</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalMiniLabel}>Cor</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
              {['#5442D6', '#16A34A', '#DC2626', '#2563EB', '#D97706', '#DB2777'].map((cor) => (
                <TouchableOpacity
                  key={cor}
                  style={[
                    styles.colorCirclePick,
                    { backgroundColor: cor },
                    novaCatCor === cor && { borderWidth: 2.5, borderColor: '#111827' },
                  ]}
                  onPress={() => setNovaCatCor(cor)}
                />
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#E5E7EB' }]}
                onPress={() => setCategoriaModalVisible(false)}
              >
                <Text style={{ color: '#374151', fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#5442D6' }]}
                onPress={handleSalvarCategoria}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Criar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>


    // modal da meta
      <Modal
        visible={metaModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMetaModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nova meta</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Nome da sua meta"
              placeholderTextColor="#9CA3AF"
              value={novaMetaTitulo}
              onChangeText={setNovaMetaTitulo}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Valor (R$ 0,00)"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={novaMetaObjetivo}
              onChangeText={(t) => setNovaMetaObjetivo(formatarMoeda(t))}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Valor inicial (opcional)"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={novaMetaInicial}
              onChangeText={(t) => setNovaMetaInicial(formatarMoeda(t))}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#E5E7EB' }]}
                onPress={() => setMetaModalVisible(false)}
              >
                <Text style={{ color: '#374151', fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#5442D6' }]}
                onPress={handleSalvarMeta}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

   
      <Modal
        visible={aporteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAporteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{metaSelecionada?.titulo}</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="R$ 0,00"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={valorAporte}
              onChangeText={(t) => setValorAporte(formatarMoeda(t))}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#E5E7EB' }]}
                onPress={() => setAporteModalVisible(false)}
              >
                <Text style={{ color: '#374151', fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#16A34A' }]}
                onPress={handleConfirmarAporte}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}


// CSS
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F3F7',
  },
  centerScreen: {
    flex: 1,
    backgroundColor: '#F2F3F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pyramidContainer: {
    width: 32,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  logoRikas: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  logoMat: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3B82F6',
  },
  logoSubtitle: {
    fontSize: 12,
    color: '#374151',
    marginTop: -2,
  },
  splashTitle: {
    fontSize: 32,
    fontWeight: '500',
    color: '#111827',
    letterSpacing: 0.5,
  },
  welcomeContent: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faleConoscoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#A7F3D0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  faleConoscoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '500',
    color: '#111827',
    lineHeight: 32,
    marginTop: 12,
  },
  illustrationBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 14,
    paddingBottom: 8,
  },
  bar: {
    width: 32,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  authButtonsSection: {
    width: '100%',
  },
  primaryPurpleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5442D6',
    paddingVertical: 15,
    borderRadius: 10,
  },
  primaryPurpleButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  smallGrayText: {
    fontSize: 12,
    color: '#374151',
  },
  smallBoldText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  linkBlueText: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '600',
  },
  termsFooter: {
    fontSize: 10,
    color: '#4B5563',
    textAlign: 'center',
    marginTop: 22,
  },
  formScroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
  },
  backBtn: {
    marginBottom: 14,
    alignSelf: 'flex-start',
    padding: 4,
  },
  formTitle: {
    fontSize: 30,
    fontWeight: '500',
    color: '#111827',
    marginTop: 22,
  },
  formSubtitle: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 4,
    marginBottom: 22,
  },
  inputWrapper: {
    marginBottom: 14,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputBoxError: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  inputIcon: {
    marginRight: 10,
  },
  ddiText: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: '500',
  },
  verticalDivider: {
    width: 1,
    height: 22,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5442D6',
    height: 52,
    borderRadius: 10,
    marginTop: 16,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  switchAuthRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  switchAuthText: {
    fontSize: 13,
    color: '#111827',
  },
  privacyBox: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginTop: 22,
    paddingHorizontal: 12,
  },
  privacyText: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 17,
  },
  incomeHeroTitle: {
    fontSize: 23,
    fontWeight: '500',
    color: '#111827',
    lineHeight: 30,
    marginTop: 24,
    marginBottom: 22,
  },
  incomeInputCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 54,
    elevation: 2,
  },
  incomeLabel: {
    fontSize: 15,
    color: '#4B5563',
    fontWeight: '500',
  },
  incomeVerticalDivider: {
    width: 1,
    height: 26,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 10,
  },
  incomeValueInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
    textAlign: 'right',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  chipBtn: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipBtnActive: {
    backgroundColor: '#5442D6',
  },
  chipText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  otherIncomeSection: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 12,
  },
  otherIncomeTitle: {
    fontSize: 22,
    color: '#4B5563',
    fontWeight: '400',
    marginBottom: 14,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  radioCircleSelected: {
    backgroundColor: '#5442D6',
  },
  radioInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  radioText: {
    fontSize: 17,
    color: '#111827',
    fontWeight: '500',
  },
  radioSeparator: {
    width: 1,
    height: 28,
    backgroundColor: '#4B5563',
    marginHorizontal: 8,
  },
  conditionalBox: {
    alignItems: 'center',
    width: '100%',
  },
  conditionalLabel: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '500',
  },
  conditionalInputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 46,
    width: 170,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#5442D6',
  },
  conditionalInputDisabled: {
    backgroundColor: '#E5E7EB',
    borderColor: '#D1D5DB',
  },
  conditionalInput: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
    textAlign: 'center',
  },
  incomeErrorText: {
    color: '#EF4444',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  successTitle: {
    fontSize: 32,
    fontWeight: '500',
    color: '#111827',
  },
  homeContainer: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  homeScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 90,
  },
  homeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  homeGreeting: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerAvatarImg: {
    width: '100%',
    height: '100%',
  },
  profileAvatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  balanceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  balanceBigValue: {
    fontSize: 30,
    fontWeight: '700',
    color: '#111827',
    marginTop: 4,
    marginBottom: 16,
  },
  summaryCardsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryMiniCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  summaryMiniLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  summaryIncomeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16A34A',
    marginTop: 2,
  },
  summaryExpenseText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
    marginTop: 2,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
    paddingHorizontal: 6,
  },
  quickActionItem: {
    alignItems: 'center',
  },
  quickActionCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  miniChartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dualBarTrack: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  transactionsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  transactionsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5442D6',
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  transactionName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  transactionCategory: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyListText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 13,
    paddingVertical: 20,
  },
  subHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  subBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  subHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  subAddBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  simpleSummaryBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  summaryBoxLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  summaryBoxValue: {
    fontSize: 26,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 14,
  },
  simpleActionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  simpleActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  catDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  catCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  catCardAmount: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  goalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  goalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  goalSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  goalPercent: {
    fontSize: 15,
    fontWeight: '700',
    color: '#5442D6',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#5442D6',
    borderRadius: 4,
  },
  goalDepositBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 12,
  },
  goalDepositText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  chartBarsArea: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingTop: 6,
  },
  chartColumn: {
    alignItems: 'center',
    flex: 1,
  },
  chartBarValue: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  chartBarTrack: {
    width: 38,
    height: 135,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  chartBarFill: {
    width: '100%',
    borderRadius: 8,
  },
  chartBarLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
  },
  filterTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
  },
  filterPillActive: {
    backgroundColor: '#5442D6',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    backgroundColor: '#5442D6',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 0,
  },
  bottomNavItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
  },
  bottomNavLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 3,
    fontWeight: '500',
  },
  profileTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  profilePageTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  editBadgeBtn: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  editBadgeText: {
    color: '#111827',
    fontWeight: '600',
    fontSize: 13,
  },
  saveBadgeBtn: {
    backgroundColor: '#16A34A',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  saveBadgeText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  profileHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  bigAvatarWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  bigAvatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  bigAvatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bigAvatarInitial: {
    fontSize: 34,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#5442D6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileDisplayName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  profileDisplayEmail: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
  },
  infoFieldRow: {
    paddingVertical: 12,
  },
  infoFieldLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  infoFieldValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginTop: 2,
  },
  infoFieldInput: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    borderBottomWidth: 1,
    borderBottomColor: '#5442D6',
    paddingVertical: 2,
    marginTop: 2,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  actionMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  actionMenuText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  logoutButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 18,
  },
  logoutButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
  },
  photoOptionRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  photoOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  modalCancelBtn: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 8,
  },
  modalCancelText: {
    color: '#6B7280',
    fontWeight: '600',
    fontSize: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  modalMiniLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
    fontSize: 14,
    color: '#111827',
  },
  catSelectChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginRight: 8,
    backgroundColor: '#F9FAFB',
  },
  catSelectChipText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  typeToggleBtn: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorCirclePick: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  modalBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});