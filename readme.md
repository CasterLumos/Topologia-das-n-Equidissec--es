```markdown
# Análise Dinâmica de Equidissecções (Teorema de Monsky)

Este repositório contém uma ferramenta computacional interativa desenvolvida para explorar e visualizar o problema das equidissecções em polígonos, com foco no **Teorema de Monsky**. 

A aplicação demonstra as curvas de existência geométrica no espaço de parâmetros e a topologia dos sub-triângulos, servindo como apoio visual e analítico para validação de hipóteses matemáticas.

## 🧮 Sobre o Projeto (Contexto Matemático)

O Teorema de Monsky afirma que um quadrado não pode ser dissecado em um número ímpar $n$ de triângulos com áreas estritamente iguais. A prova clássica exige o uso da **Valoração 2-ádica** combinada com o **Lema de Sperner**.

Este visualizador aborda o problema pelo ponto de vista da Geometria Euclidiana clássica. Ele permite analisar o polígono canônico $Q(a,b)$ (o semi-quadrado) e provar visualmente que:
1. No plano real contínuo, a geometria e a álgebra permitem infinitas configurações físicas para essas dissecções (representadas pelas curvas de solução).
2. Tais configurações esbarram em restrições topológicas rigorosas (degenerações para triângulos ou colapso para polígonos côncavos/dardos).

A ferramenta tangibiliza o "abismo" entre a existência euclidiana (visível nas curvas) e a restrição combinatória/2-ádica que fundamenta o teorema.

## ✨ Funcionalidades

* **Espaço de Soluções Algébricas:** Plotagem dinâmica de famílias de curvas hiperbólicas e lineares que representam os lugares geométricos válidos para as $n$-equidissecções.
* **Malha Geométrica Sincronizada:** Renderização em tempo real do polígono com os cortes internos projetados fisicamente.
* **Motor de Frações Exatas:** Conversão algorítmica por frações contínuas aliada à fórmula de Shoelace, exibindo a área exata e irredutível de cada sub-triângulo (eliminando imprecisões de ponto flutuante).
* **Proteção Topológica Computacional:** 
  * Identificação de fronteiras de degeneração (ex: a reta $a+b=1$).
  * Feedback visual (mudança de cores e "buracos") para alertar quando a geometria transiciona de um semi-quadrado convexo para um dardo côncavo ou degenera em um triângulo.
* **Design Responsivo e Interativo:** Controle deslizante (slider) adaptado para interfaces touch e telas de diferentes dimensões (celulares e desktops).

## 🛠️ Tecnologias Utilizadas

O projeto foi construído inteiramente com tecnologias web nativas, sem dependência de frameworks pesados ou servidores de backend:

* **HTML5 & CSS3:** Estruturação e estilização do layout flexível.
* **JavaScript (Vanilla):** Motor matemático (álgebra, geometria e conversão fracionária).
* **Plotly.js:** Biblioteca de renderização gráfica de alta performance para a plotagem das curvas e dos polígonos.

## 📂 Estrutura de Arquivos
```text
/
├── index.html       # Interface principal da aplicação
├── style/
│   └── style.css    # Estilos da interface
├── js/
│   ├── script.js    # Lógica central (Motor matemático e renderização)
│   └── plotly-2.27.0.min.js    # Biblioteca Plotly minimizada
└── README.md
```

## 🚀 Como Executar

O projeto roda inteiramente no lado do cliente (client-side). Para executá-lo, você só precisa de um navegador de internet atualizado.

1. Clone o repositório:
   ```bash
   git clone [https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git](https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git)
   ```
2. Navegue até a pasta do projeto e abra o arquivo `index.html` em qualquer navegador (Chrome, Firefox, Edge, Safari):
   ```bash
   # Usuários de Linux/macOS podem usar o terminal:
   open index.html
   ```
*(Alternativa: Você pode utilizar extensões como o "Live Server" do VS Code para hospedar localmente durante o desenvolvimento).*

```
