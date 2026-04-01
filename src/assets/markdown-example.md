![](https://files.mdnice.com/logo.svg)

请使用 **Chrome** 浏览器。

请阅读下方文本熟悉工具使用方法，本文可直接拷贝到微信中预览。

## 1 Markdown Nice 简介

- 支持自定义样式的 Markdown 编辑器
- 支持微信公众号、知乎和稀土掘金
- 欢迎扫码回复「排版」加入推文群

![](https://files.mdnice.com/pic/cd3ca20c-896f-4cfc-9bdd-c4c58e69ba26.jpg)

## 2 主题

**https://product.mdnice.com/themes/**

欢迎提交主题，提供更多文章示例~~

## 3 通用语法

### 3.1 标题

在文字写书写不同数量的`#`可以完成不同的标题，如下：

# 一级标题

## 二级标题

### 三级标题

### 3.2 无序列表

无序列表的使用，在符号`-`后加空格使用。如下：

- 无序列表 1
- 无序列表 2
- 无序列表 3

如果要控制列表的层级，则需要在符号`-`前使用空格。如下：

- 无序列表 1
- 无序列表 2
  - 无序列表 2.1
  - 无序列表 2.2

**由于微信原因，最多支持到二级列表**。

### 3.3 有序列表

有序列表的使用，在数字及符号`.`后加空格后输入内容，如下：

1. 有序列表 1
2. 有序列表 2
3. 有序列表 3

### 3.4 粗体和斜体

粗体的使用是在需要加粗的文字前后各加两个`*`。

而斜体的使用则是在需要斜体的文字前后各加一个`*`。

如果要使用粗体和斜体，那么就是在需要操作的文字前后加三个`*`。如下：

**这个是粗体**

_这个是斜体_

**_这个是粗体加斜体_**

注：由于 commonmark 标准，可能会导致加粗与想象不一致，如下

**今天天气好晴朗，**处处好风光。

这个是正常现象，请参考[加粗 Issue](https://github.com/markdown-it/markdown-it/issues/410 "加粗 Issue")。

### 3.5 链接

微信公众号仅支持公众号文章链接，即域名为`https://mp.weixin.qq.com/`的合法链接。使用方法如下所示：

对于该论述，欢迎读者查阅之前发过的文章，[你是《未来世界的幸存者》么？](https://mp.weixin.qq.com/s/s5IhxV2ooX3JN_X416nidA)

### 3.6 引用

引用的格式是在符号 `>` 后面书写文字，文字的内容可以包含标题、链接、图片、粗体和斜体等。

示例如下：

> ### 一级引用示例
> 
> 读一本好书，就是在和高尚的人谈话。 **——歌德**
> 
> [Markdown Nice最全功能介绍](https://mp.weixin.qq.com/s/lM808MxUu6tp8zU8SBu3sg)
> 
> ![这里写图片描述](https://files.mdnice.com/pic/cd3ca20c-896f-4cfc-9bdd-c4c58e69ba26.jpg)


### 3.7 分割线

可以在一行中用三个以上的减号来建立一个分隔线，同时需要在分隔线的上面空一行。如下：

---

### 3.8 删除线

删除线的使用，在需要删除的文字前后各使用两个`~`，如下：

~~这是要被删除的内容。~~

### 3.9 表格

可以使用冒号来定义表格的对齐方式，如下：

| 姓名       | 年龄 |         工作 |
| :--------- | :--: | -----------: |
| 小可爱     |  18  |     吃可爱多 |
| 小小勇敢   |  20  |   爬棵勇敢树 |
| 小小小机智 |  22  | 看一本机智书 |

宽度过长的表格可以滚动，可在自定义主题中调节宽度：

| 姓名       | 年龄 |         工作 |      邮箱       |    手机     |
| :--------- | :--: | -----------: | :-------------: | :---------: |
| 小可爱     |  18  |     吃可爱多 | lovely@test.com | 18812345678 |
| 小小勇敢   |  20  |   爬棵勇敢树 | brave@test.com  | 17712345678 |
| 小小小机智 |  22  | 看一本机智书 | smart@test.com  | 16612345678 |

### 3.10 图片

插入图片，如果是行内图片则无图例，否则有图例，格式如下：

![这里写图片描述](https://files.mdnice.com/pic/cd3ca20c-896f-4cfc-9bdd-c4c58e69ba26.jpg)

可以通过在图片尾部添加宽度和高度控制图片大小，用法如下：

![同时设置宽度和高度](https://files.mdnice.com/logo.png =150x150)

![只设置宽度，推荐使用百分比](https://files.mdnice.com/logo.png =40%x)

该语法比较特殊，其他 Markdown 编辑器不完全通用。

支持 jpg、png、gif、svg 等图片格式，**其中 svg 文件仅可在微信公众平台中使用**，svg 文件示例如下：

![](https://files.mdnice.com/i-am-svg.svg)

- 支持图片**拖拽和截图粘贴**到编辑器中上传，上传时使用当前选择的图床。
- 可使用**格式->图片**上传本地图片，网站目前支持「图壳」图床，失败率低，但是只可保存一天用于排版

**注：仅支持 https 的图片，图片粘贴到微信、知乎或掘金时会自动上传其服务器，不必担心使用上述图床会导致图片丢失**。

图片还可以和链接嵌套使用，能够实现推荐卡片的效果，用法如下：

[![Markdown Nice 最全功能介绍](https://files.mdnice.com/dance.gif)](https://mp.weixin.qq.com/s/lM808MxUu6tp8zU8SBu3sg)

## 4. 特殊语法

### 4.1 脚注

> 支持平台：微信公众号、知乎。

脚注与链接的区别如下所示：

```markdown
链接：[文字](链接)
脚注：[文字](脚注解释 "脚注名字")
```

有人认为在[大前端时代](https://en.wikipedia.org/wiki/Front-end_web_development "Front-end web development")的背景下，移动端开发（Android、IOS）将逐步退出历史舞台。

[全栈工程师](是指掌握多种技能，并能利用多种技能独立完成产品的人。 "什么是全栈工程师")在业务开发流程中起到了至关重要的作用。

脚注内容请拉到最下面观看。

### 4.2 代码块

> 支持平台：微信公众号、知乎。

如果在一个行内需要引用代码，只要用反引号引起来就好，如下：

Use the `printf()` function.

在需要高亮的代码块的前一行及后一行使用三个反引号，同时**第一行反引号后面表示代码块所使用的语言**，如下：

```java
// FileName: HelloWorld.java
public class HelloWorld {
  // Java 入口程序，程序从此入口
  public static void main(String[] args) {
    System.out.println("Hello,World!"); // 向控制台打印一条语句
  }
}
```

支持以下语言种类：

```
bash
clojure，cpp，cs，css
dart，dockerfile, diff
erlang
go，gradle，groovy
haskell
java，javascript，json，julia
kotlin
lisp，lua
makefile，markdown，matlab
objectivec
perl，php，python
r，ruby，rust
scala，shell，sql，swift
tex，typescript
verilog，vhdl
xml
yaml
```

如果想要更换代码主题，可在上方挑选，不支持代码主题自定义。

其中**微信代码主题与微信官方一致**，有以下注意事项：

- 带行号且不换行，代码大小与官方一致
- 需要在代码块处标志语言，否则无法高亮
- 粘贴到公众号后，用鼠标点代码块内外一次，完成高亮

diff 不能同时和其他语言的高亮同时显示，且需要调整代码主题为微信代码主题以外的代码主题才能看到 diff 效果，使用效果如下:

```diff
+ 新增项
- 删除项
```

**其他主题不带行号，可自定义是否换行，代码大小与当前编辑器一致**

### 4.3 数学公式

> 支持平台：微信公众号、知乎。

行内公式使用方法，比如这个化学公式：$\ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-}$

块公式使用方法如下：

$$H(D_2) = -\left(\frac{2}{4}\log_2 \frac{2}{4} + \frac{2}{4}\log_2 \frac{2}{4}\right) = 1$$

矩阵：

$$
  \begin{pmatrix}
  1 & a_1 & a_1^2 & \cdots & a_1^n \\
  1 & a_2 & a_2^2 & \cdots & a_2^n \\
  \vdots & \vdots & \vdots & \ddots & \vdots \\
  1 & a_m & a_m^2 & \cdots & a_m^n \\
  \end{pmatrix}
$$

公式由于微信不支持，目前的解决方案是转成 svg 放到微信中，无需调整，矢量不失真。

目前测试如果公式量过大，在 Chrome 下会存在粘贴后无响应，但是在 Firefox 中始终能够成功。

### 4.4 TOC

> 支持平台：微信公众号、知乎。

TOC 全称为 Table of Content，列出全部标题。由于示例标题过多，需要使用将下方代码段去除即可。

```
[TOC]
```

由于微信只支持到二级列表，本工具仅支持二级标题和三级标题的显示。

### 4.5 注音符号

> 支持平台：微信公众号。

支持注音符号，用法如下：

Markdown Nice 这么好用，简直是{喜大普奔|hē hē hē hē}呀！

### 4.6 横屏滑动幻灯片

> 支持平台：微信公众号。

通过`<![](url),![](url)>`这种语法设置横屏滑动滑动片，具体用法如下：

<![蓝1](https://files.mdnice.com/blue.jpg),![绿2](https://files.mdnice.com/green.jpg),![红3](https://files.mdnice.com/red.jpg)>

### 4.7 容器块

> 支持平台：微信公众号。

通过`::: block-1`开头，`:::`结尾，来设置容器块，容器块内可以使用任意 markdown 语法，容器块内显示样式可自定义，不会被外部干扰

目前仅支持三种容器块，`block-1`、`block-2`和`block-3`

::: block-1

### 容器块 1 示例

> 读一本好书，就是在和高尚的人谈话。 **——歌德**

:::

::: block-2

### 容器块 2 示例

> 读一本好书，就是在和高尚的人谈话。 **——歌德**

:::

::: block-3

### 容器块 3 示例

> 读一本好书，就是在和高尚的人谈话。 **——歌德**

:::

### 4.8 分列

> 支持平台：微信公众号。
对于需要 2 列展示的内容，可以通过分列语法实现，可以设置左右比例，不设置时默认各为50%，示例如下：

:::: column
::: column-left

**左边的内容**

![左边的图片](https://files.mdnice.com/blue.jpg)

:::
::: column-right

**右边的内容**

![右边的图片](https://files.mdnice.com/green.jpg)

:::
::::

设置百分比示例如下：

:::: column
::: column-left 30%

**左边的内容**

![左边的图片](https://files.mdnice.com/blue.jpg)

:::
::: column-right 70%

**右边的内容**

![右边的图片](https://files.mdnice.com/green.jpg)

:::
::::

## 5 其他语法

### 5.1 HTML

支持原生 HTML 语法，请写内联样式，如下：

<span style="display:block;text-align:right;color:orangered;">橙色居右</span>
<span style="display:block;text-align:center;color:orangered;">橙色居中</span>

### 5.2 UML

不支持，推荐使用开源工具`https://draw.io/`制作后再导入图片

### 5.3 更多文档

更多文档请参考 [mdnice 产品主页](https://product.mdnice.com/articles/ "更多文档")



# 探索 Markdown 的奇妙世界

欢迎来到 Markdown 的奇妙世界！无论你是写作爱好者、开发者、博主，还是想要简单记录点什么的人，Markdown 都能成为你新的好伙伴。它不仅让写作变得简单明了，还能轻松地将内容转化为漂亮的网页格式。今天，我们将全面探讨 Markdown 的基础和进阶语法，让你在这个过程中充分享受写作的乐趣！

Markdown 是一种轻量级标记语言，用于格式化纯文本。它以简单、直观的语法而著称，可以快速地生成 HTML。Markdown 是写作与代码的完美结合，既简单又强大。

## Markdown 基础语法

### 1. 标题：让你的内容层次分明

用 `#` 号来创建标题。标题从 `#` 开始，`#` 的数量表示标题的级别。

```markdown
# 一级标题

## 二级标题

### 三级标题

#### 四级标题
```

以上代码将渲染出一组层次分明的标题，使你的内容井井有条。

### 2. 段落与换行：自然流畅

Markdown 中的段落就是一行接一行的文本。要创建新段落，只需在两行文本之间空一行。

### 3. 字体样式：强调你的文字

- **粗体**：用两个星号或下划线包裹文字，如 `**粗体**` 或 `__粗体__`。
- _斜体_：用一个星号或下划线包裹文字，如 `*斜体*` 或 `_斜体_`。
- ~~删除线~~：用两个波浪线包裹文字，如 `~~删除线~~`。
- ==高亮==：用两个等号包裹文字，如 `==高亮==`。
- ++下划线++：用两个加号包裹文字，如 `++下划线++`。
- ~波浪线~：用一个波浪线包裹文字，如 `~波浪线~`。

这些简单的标记可以让你的内容更有层次感和重点突出。

### 4. 列表：整洁有序

- **无序列表**：用 `-`、`*` 或 `+` 加空格开始一行。
- **有序列表**：使用数字加点号（`1.`、`2.`）开始一行。

在列表中嵌套其他内容？只需缩进即可实现嵌套效果。

- 无序列表项 1
  1. 嵌套有序列表项 1
  2. 嵌套有序列表项 2
- 无序列表项 2

1. 有序列表项 1
2. 有序列表项 2

### 5. 链接与图片：丰富内容

- **链接**：用方括号和圆括号创建链接 `[显示文本](链接地址)`。
- **图片**：和链接类似，只需在前面加上 `!`，如 `![描述文本](图片链接)`。

[访问 Doocs](https://github.com/doocs)

![doocs](https://cdn-doocs.oss-cn-shenzhen.aliyuncs.com/gh/doocs/md/images/logo-2.png)

轻松实现富媒体内容展示！

> 因微信公众号平台不支持除公众号内容以外的链接，故其他平台的链接，会呈现链接样式但无法点击跳转。

> 对于这些链接请注意明文书写，或点击左上角「格式->微信外链接转底部引用」开启引用，这样就可以在底部观察到链接指向。

另外，使用 `<![alt](url),![alt](url)>` 语法可以创建横屏滑动幻灯片，支持微信公众号平台。建议使用相似尺寸的图片以获得最佳显示效果。

### 6. 引用：引用名言或引人深思的句子

使用 `>` 来创建引用，只需在文本前面加上它。多层引用？在前一层 `>` 后再加一个就行。

> 这是一个引用
>
> > 这是一个嵌套引用

这让你的引用更加富有层次感。

### 7. 代码块：展示你的代码

- **行内代码**：用反引号包裹，如 `code`。
- **代码块**：用三个反引号包裹，并指定语言，如：

```js
console.log(`Hello, Doocs!`)
```

语法高亮让你的代码更易读。

### 8. 分割线：分割内容

用三个或更多的 `-`、`*` 或 `_` 来创建分割线。

---

为你的内容添加视觉分隔。

### 9. 表格：清晰展示数据

Markdown 支持简单的表格，用 `|` 和 `-` 分隔单元格和表头。

| 项目人员                                    | 邮箱                   | 微信号       |
| ------------------------------------------- | ---------------------- | ------------ |
| [yanglbme](https://github.com/yanglbme)     | contact@yanglibin.info | YLB0109      |
| [YangFong](https://github.com/YangFong)     | yangfong2022@gmail.com | yq2419731931 |
| [thinkasany](https://github.com/thinkasany) | thinkasany@gmail.com   | thinkasany   |

这样的表格让数据展示更为清爽！

> 手动编写标记太麻烦？我们提供了便捷方式。左上方点击「编辑->插入表格」，即可快速实现表格渲染。

## Markdown 进阶技巧

### 1. LaTeX 公式：完美展示数学表达式

Markdown 允许嵌入 LaTeX 语法展示数学公式：

- **行内公式**：用 `$` 包裹公式，如 $E = mc^2$。
- **块级公式**：用 `$$` 包裹公式，如：

$$
\begin{aligned}
d_{i, j} &\leftarrow d_{i, j} + 1 \\
d_{i, y + 1} &\leftarrow d_{i, y + 1} - 1 \\
d_{x + 1, j} &\leftarrow d_{x + 1, j} - 1 \\
d_{x + 1, y + 1} &\leftarrow d_{x + 1, y + 1} + 1
\end{aligned}
$$

1. 列表内块公式 1

$$
\chi^2 = \sum \frac{(O - E)^2}{E}
$$

2. 列表内块公式 2

$$
\chi^2 = \sum \frac{(|O - E| - 0.5)^2}{E}
$$

这是展示复杂数学表达的利器！

### 2. Mermaid 流程图：可视化流程

Mermaid 是强大的可视化工具，可以在 Markdown 中创建流程图、时序图等。

```mermaid
graph LR
  A[GraphCommand] --> B[update]
  A --> C[goto]
  A --> D[send]

  B --> B1[更新状态]
  C --> C1[流程控制]
  D --> D1[消息传递]
```

```mermaid
graph TD;
  A-->B;
  A-->C;
  B-->D;
  C-->D;
```

```mermaid
pie
  title Key elements in Product X
  "Calcium" : 42.96
  "Potassium" : 50.05
  "Magnesium" : 10.01
  "Iron" : 5
```

```mermaid
pie
  title 为什么总是宅在家里？
  "喜欢宅" : 45
  "天气太热" : 70
  "穷" : 500
  "没人约" : 95
```

这种方式不仅能直观展示流程，还能提升文档的专业性。

> 更多用法，参见：[Mermaid User Guide](https://mermaid.js.org/intro/getting-started.html)。

### 3. PlantUML 流程图：可视化流程

PlantUML 是强大的可视化工具，可以在 Markdown 中创建流程图、时序图等。

```plantuml
@startuml
participant Participant as Foo
actor       Actor       as Foo1
boundary    Boundary    as Foo2
control     Control     as Foo3
entity      Entity      as Foo4
database    Database    as Foo5
collections Collections as Foo6
queue       Queue       as Foo7
Foo -> Foo1 : To actor
Foo -> Foo2 : To boundary
Foo -> Foo3 : To control
Foo -> Foo4 : To entity
Foo -> Foo5 : To database
Foo -> Foo6 : To collections
Foo -> Foo7: To queue
@enduml
```

> 更多用法，参见：[PlantUML 主页](https://plantuml.com/zh/)。

### 4. Ruby 注音：注音标注

支持两种格式：

```md
1. [文字]{注音}
2. [文字]^(注音)
```

渲染效果如下：

[你好]{nǐ hǎo} [世界]{shì jiè}

支持四种分隔符： `・`（中点）、`．` (全角句点)、`。` (中文句号)、`-` (英文减号)

示例：

```md
[你好世界]{nǐ・hǎo・shì・jiè}
[小夜時雨]^(さ・よ・しぐれ)
```

[你好世界]{nǐ・hǎo・shì・jiè}
[小夜時雨]^(さ・よ・しぐれ)

当字符串数量与分隔符数量不匹配时，会自动匹配到最合适的分隔符。

```md
[小夜時雨]{さ・よ・しぐれ}
[小夜時雨]{さ・よ}
[小夜]{さ・よ・しぐれ}
[小夜時雨]{さ・よ・しぐれ・extra}
```

[小夜時雨]{さ・よ・しぐれ}
[小夜時雨]{さ・よ}
[小夜]{さ・よ・しぐれ}
[小夜時雨]{さ・よ・しぐれ・extra}

## 结语

Markdown 是一种简单、强大且易于掌握的标记语言，通过学习基础和进阶语法，你可以快速创作内容并有效传达信息。无论是技术文档、个人博客还是项目说明，Markdown 都是你的得力助手。希望这篇内容能够带你全面了解 Markdown 的潜力，让你的写作更加丰富多彩！

现在，拿起 Markdown 编辑器，开始创作吧！探索 Markdown 的世界，你会发现它远比想象中更精彩！

#### 推荐阅读

- [阿里又一个 20k+ stars 开源项目诞生，恭喜 fastjson！](https://mp.weixin.qq.com/s/RNKDCK2KoyeuMeEs6GUrow)
- [刷掉 90% 候选人的互联网大厂海量数据面试题（附题解 + 方法总结）](https://mp.weixin.qq.com/s/rjGqxUvrEqJNlo09GrT1Dw)
- [好用！期待已久的文本块功能究竟如何在 Java 13 中发挥作用？](https://mp.weixin.qq.com/s/kalGv5T8AZGxTnLHr2wDsA)
- [2019 GitHub 开源贡献排行榜新鲜出炉！微软谷歌领头，阿里跻身前 12！](https://mp.weixin.qq.com/s/_q812aGD1b9QvZ2WFI0Qgw)

---

<center>
    <img src="https://cdn-doocs.oss-cn-shenzhen.aliyuncs.com/gh/doocs/md/images/1648303220922-7e14aefa-816e-44c1-8604-ade709ca1c69.png" style="width: 100px;">
</center>



::: block-1

# 简介

![](https://files.mdnice.com/user/3441/841419e3-2a77-4285-b057-f93c5262c079.png)


## 昵称：snow

- *年龄*：1993.10
- *身高*：154cm
- *现居*：广东广州
- *家乡*：广东江门
- *学历*：本科
- *工作*：创意设计师
- **小姐姐ID：834423（已实名认证）**

:::

## 如何申请认识Ta ↓↓

::: block-2

**扫码或在公众号内回复小姐姐ID**

**“834423”**

**即可申请认识小姐姐～**

![](https://files.mdnice.com/user/3441/8e802152-0600-408b-a3e4-4b8cdcfc8ed7.png =50%x)

也可直接联系豆子咨询详情

豆子微信：dou-04

已有豆子其他微信的同学无需重复添加

:::

## #她的自述

::: block-1

打工人品牌设计师一枚，广东妹纸，性格偏安静偏宅，感觉目前状态挺自洽，经济独立，能照顾好自己

![](https://files.mdnice.com/user/3441/1863188e-72c3-49e3-958b-c42fe4fbf610.png)

- **兴趣爱好：**看书
- **家庭背景：**

一家四口 有个哥哥，已经结婚啦

:::

## 理想的另一半

::: block-1

![](https://files.mdnice.com/user/3441/62d0124f-0ed0-4b44-a147-b304a53444ec.png)

- **爱情观：**

三观合，希望相互把对方放在以后的计划里 。

- **理想的另一半：**

理想的另一半希望是有责任感 真诚 积极向上的。身高要求168以上

:::

## 更多优秀单身青年 ↓↓

:::: column
::: column-left

![](https://files.mdnice.com/user/3441/0d767a6d-f477-4f8c-92f3-8cdb28f1292d.png)

温柔可爱的汽车工程师妹纸 

**ID:842406**

:::
::: column-right

![](https://files.mdnice.com/user/3441/7eefce95-205c-4d61-a459-4ede4eb8a87a.png)

身材高挑气质佳的阿里HR

**ID:843840**

:::
::::

:::: column
::: column-left

![](https://files.mdnice.com/user/3441/af41fa65-e45a-4c51-a58e-ed60ec8b7954.png)

阿里产品经理兼职瑜伽教师

**ID:838471**
:::
::: column-right

![](https://files.mdnice.com/user/3441/e7037c68-6287-40bc-b63a-e7d4218f35c1.png)

深二代,北师大毕业,智慧美女

**ID:845442**

:::
::::

::: block-1

### 如何认识上述优质异性：

点击关注公众号 ↓↓↓

在公众号后台对话框输入对方的“**ID号**”，即可申请认识TA！

:::

## 各地优秀单身征友贴汇总

::: block-3

[广州女生 >>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=1&sn=bd82c2c97957949d6f6d3095069bbd5a&chksm=e82c9b94df5b12821c5a7def34a701c51fc7f58b928d4ff18e5ce5621f6b33280dbdf210c1cb&scene=21#wechat_redirect)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[广州男生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=4&sn=882327b5a32e2797895347e57444d5f1&chksm=e82c9b94df5b12825e0905169582df00089d2d182c04661dec3c9a0278dee8a357a8dbc12bb3&scene=21#wechat_redirect)

[深圳女生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=2&sn=9a2730a43645ef7ea98d35f023557ee0&chksm=e82c9b94df5b1282d7a6f6aa7d08d5ce59f5a3f60bf908cdfe3773c66f9aea0498605eac5200&scene=21#wechat_redirect)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[深圳男生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=4&sn=882327b5a32e2797895347e57444d5f1&chksm=e82c9b94df5b12825e0905169582df00089d2d182c04661dec3c9a0278dee8a357a8dbc12bb3&scene=21#wechat_redirect)

[杭州女生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=3&sn=fd91611ae0555322cb2b9623d5227dce&chksm=e82c9b94df5b1282462ae3ed0bbc69ef206b73c249e38582c3eb6fdfe0462316a4f6be970b1b&scene=21#wechat_redirect)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[杭州男生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=5&sn=2dccf6c38d883573ef6c6879d274f00d&chksm=e82c9b94df5b1282e2cebfb82ece5901091619bb1cd87b63cfbb027f9212b6ac4584b2a9dc20&scene=21#wechat_redirect)

[上海女生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=3&sn=fd91611ae0555322cb2b9623d5227dce&chksm=e82c9b94df5b1282462ae3ed0bbc69ef206b73c249e38582c3eb6fdfe0462316a4f6be970b1b&scene=21#wechat_redirect)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[上海男生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=5&sn=2dccf6c38d883573ef6c6879d274f00d&chksm=e82c9b94df5b1282e2cebfb82ece5901091619bb1cd87b63cfbb027f9212b6ac4584b2a9dc20&scene=21#wechat_redirect)

[北京女生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558276&idx=6&sn=db44de02870222bd43fed15527b4844c&chksm=e82c9b94df5b12827c6d1fb630557ac4b7ce45c316a95de38878a77771666728f39111a3d838&scene=21#wechat_redirect)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[北京男生>>](https://mp.weixin.qq.com/s?__biz=MzIyMjMyNTM3NQ==&mid=2247558273&idx=6&sn=d701181087822c87017f48cdc5247298&chksm=e82c9b91df5b1287ae334e1a8168186f6ef5974022c82d4b50774e3a1919f99388ad45f12ebb&scene=21#wechat_redirect)

广州/深圳/杭州/北京/上海等其他各地更多优秀单身

请在**【丘比特忙】**小程序内直接认识

:::